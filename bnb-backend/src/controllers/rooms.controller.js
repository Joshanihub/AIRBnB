const pool = require("../config/db");
const logger = require("../utils/logger");

/**
 * Get all rooms (with availability, location, and price filtering)
 */
exports.getAllRooms = async (req, res) => {
  try {
    const { lat, lng, radius = 50, check_in, check_out, min_price, max_price } = req.query;

    let query = `
      SELECT r.*, 
             COALESCE(json_agg(DISTINCT ri.image_url) FILTER (WHERE ri.image_url IS NOT NULL), '[]') as images,
             COALESCE(json_agg(DISTINCT s.name) FILTER (WHERE s.name IS NOT NULL), '[]') as amenities
      FROM rooms r
      LEFT JOIN room_images ri ON r.id = ri.room_id
      LEFT JOIN room_services rs ON r.id = rs.room_id
      LEFT JOIN services s ON rs.service_id = s.id
      WHERE r.is_active = true
    `;
    
    let whereClauses = ["r.is_active = true"];
    let params = [];
    let paramIndex = 1;

    // Price Filtering
    if (min_price) {
      whereClauses.push(`r.price_per_night >= $${paramIndex++}`);
      params.push(min_price);
    }
    if (max_price) {
      whereClauses.push(`r.price_per_night <= $${paramIndex++}`);
      params.push(max_price);
    }

    // Availability Filtering (Exclude rooms with overlapping bookings)
    if (check_in && check_out) {
      whereClauses.push(`
        r.id NOT IN (
          SELECT room_id FROM bookings 
          WHERE status != 'cancelled' 
          AND (check_in < $${paramIndex++} AND check_out > $${paramIndex++})
        )
      `);
      params.push(check_out, check_in);
    }

    // Build the final WHERE string
    query = `
      SELECT r.*, 
             COALESCE(json_agg(DISTINCT ri.image_url) FILTER (WHERE ri.image_url IS NOT NULL), '[]') as images,
             COALESCE(json_agg(DISTINCT s.name) FILTER (WHERE s.name IS NOT NULL), '[]') as amenities
      FROM rooms r
      LEFT JOIN room_images ri ON r.id = ri.room_id
      LEFT JOIN room_services rs ON r.id = rs.room_id
      LEFT JOIN services s ON rs.service_id = s.id
      WHERE ${whereClauses.join(" AND ")}
    `;

    // Proximity Filtering using HAVING (standard SQL doesn't allow dist in WHERE easily)
    if (lat && lng) {
      query += `
        GROUP BY r.id
        HAVING (6371 * acos(cos(radians($${paramIndex++})) * cos(radians(latitude)) * cos(radians(longitude) - radians($${paramIndex++})) + sin(radians($${paramIndex - 2})) * sin(radians(latitude)))) < $${paramIndex++}
        ORDER BY (6371 * acos(cos(radians($${paramIndex - 3})) * cos(radians(latitude)) * cos(radians(longitude) - radians($${paramIndex - 2})) + sin(radians($${paramIndex - 3})) * sin(radians(latitude)))) ASC
      `;
      params.push(lat, lng, radius);
    } else {
      query += ` GROUP BY r.id ORDER BY r.created_at DESC `;
    }

    const result = await pool.query(query, params);
    res.json(result.rows);
  } catch (error) {
    logger.error(`Get All Rooms Error: ${error.message}`);
    res.status(500).json({ message: error.message });
  }
};

/**
 * Get single room
 */
exports.getRoomById = async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query(`
      SELECT r.*, 
             COALESCE(json_agg(DISTINCT ri.image_url) FILTER (WHERE ri.image_url IS NOT NULL), '[]') as images,
             COALESCE(json_agg(DISTINCT s.name) FILTER (WHERE s.name IS NOT NULL), '[]') as amenities
      FROM rooms r
      LEFT JOIN room_images ri ON r.id = ri.room_id
      LEFT JOIN room_services rs ON r.id = rs.room_id
      LEFT JOIN services s ON rs.service_id = s.id
      WHERE r.id = $1 AND r.is_active = true
      GROUP BY r.id
    `, [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Room not found" });
    }

    res.json(result.rows[0]);
  } catch (error) {
    logger.error(`Get Room By ID Error: ${error.message}`);
    res.status(500).json({ message: error.message });
  }
};

/**
 * Create a new Room (Admin only)
 */
exports.createRoom = async (req, res) => {
  const client = await pool.connect();
  try {
    const owner_id = req.user.id;
    const { 
      name, description, price_per_night, capacity, 
      latitude, longitude, address, images, amenities 
    } = req.body;

    await client.query('BEGIN');

    // 1. Insert Room
    const roomResult = await client.query(`
      INSERT INTO rooms (owner_id, name, description, price_per_night, capacity, latitude, longitude, address)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      RETURNING *
    `, [owner_id, name, description, price_per_night, capacity, latitude, longitude, address]);

    const roomId = roomResult.rows[0].id;

    // 2. Insert Images
    if (images && images.length > 0) {
      for (const url of images) {
        await client.query(
          "INSERT INTO room_images (room_id, image_url) VALUES ($1, $2)",
          [roomId, url]
        );
      }
    }

    // 3. Associate Amenities (Services)
    if (amenities && amenities.length > 0) {
      for (const serviceName of amenities) {
        // Find or create service
        const serviceRes = await client.query(
          "INSERT INTO services (name) VALUES ($1) ON CONFLICT (name) DO UPDATE SET name = EXCLUDED.name RETURNING id",
          [serviceName]
        );
        const serviceId = serviceRes.rows[0].id;
        await client.query(
          "INSERT INTO room_services (room_id, service_id) VALUES ($1, $2) ON CONFLICT DO NOTHING",
          [roomId, serviceId]
        );
      }
    }

    await client.query('COMMIT');
    res.status(201).json(roomResult.rows[0]);
  } catch (error) {
    await client.query('ROLLBACK');
    logger.error(`Create Room Error: ${error.message}`);
    res.status(500).json({ message: error.message });
  } finally {
    client.release();
  }
};

/**
 * Become a BnB Owner (SaaS signup)
 */
exports.becomeOwner = async (req, res) => {
  try {
    const userId = req.user.id;
    const { business_name } = req.body;

    if (!business_name) {
      return res.status(400).json({ message: "Business name required" });
    }

    const result = await pool.query(
      "UPDATE users SET role = 'admin', business_name = $1 WHERE id = $2 RETURNING *",
      [business_name, userId]
    );

    res.json({
      message: "Congratulations! You are now a BnB Owner.",
      user: result.rows[0]
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
