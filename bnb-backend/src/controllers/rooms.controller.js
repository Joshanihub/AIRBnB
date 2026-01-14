const pool = require("../config/db");
const logger = require("../utils/logger");

/**
 * Get all rooms (with availability, location, price, capacity, and amenities filtering)
 */
exports.getAllRooms = async (req, res) => {
  try {
    const { 
      lat, lng, radius = 50, 
      check_in, check_out, 
      min_price, max_price, 
      capacity, amenities 
    } = req.query;

    let whereClauses = ["r.is_active = true"];
    let params = [];
    let paramIndex = 1;

    // 1. Price Filtering
    if (min_price) {
      whereClauses.push(`r.price_per_night >= $${paramIndex++}`);
      params.push(min_price);
    }
    if (max_price) {
      whereClauses.push(`r.price_per_night <= $${paramIndex++}`);
      params.push(max_price);
    }

    // 2. Capacity Filtering
    if (capacity) {
      whereClauses.push(`r.capacity >= $${paramIndex++}`);
      params.push(capacity);
    }

    // 3. Availability Filtering (Exclude overlapping bookings)
    if (check_in && check_out) {
      whereClauses.push(`
        r.id NOT IN (
          SELECT room_id FROM bookings 
          WHERE status NOT IN ('cancelled', 'completed')
          AND (check_in < $${paramIndex++} AND check_out > $${paramIndex++})
        )
      `);
      params.push(check_out, check_in);
    }

    // 4. Base Query with JSON aggregation for UI efficiency
    let query = `
      SELECT r.*, 
             COALESCE(json_agg(DISTINCT ri.image_url) FILTER (WHERE ri.image_url IS NOT NULL), '[]') as images,
             COALESCE(json_agg(DISTINCT s.name) FILTER (WHERE s.name IS NOT NULL), '[]') as amenities_list
      FROM rooms r
      LEFT JOIN room_images ri ON r.id = ri.room_id
      LEFT JOIN room_services rs ON r.id = rs.room_id
      LEFT JOIN services s ON rs.service_id = s.id
      WHERE ${whereClauses.join(" AND ")}
    `;

    // 5. Amenities Filtering (Must have ALL requested amenities)
    if (amenities) {
      const amenitiesArray = Array.isArray(amenities) ? amenities : [amenities];
      query += ` 
        GROUP BY r.id 
        HAVING ARRAY_AGG(s.name) @> $${paramIndex++}::varchar[]
      `;
      params.push(amenitiesArray);
    } else {
      query += ` GROUP BY r.id `;
    }

    // 6. Proximity Filtering (Haversine)
    if (lat && lng) {
      const latParam = paramIndex++;
      const lngParam = paramIndex++;
      const radParam = paramIndex++;
      
      // If we already have a HAVING clause (from amenities), we append with AND
      const proximityClause = `(6371 * acos(cos(radians($${latParam})) * cos(radians(latitude)) * cos(radians(longitude) - radians($${lngParam})) + sin(radians($${latParam})) * sin(radians(latitude)))) < $${radParam}`;
      
      if (amenities) {
        query += ` AND ${proximityClause} `;
      } else {
        query += ` HAVING ${proximityClause} `;
      }
      
      query += ` ORDER BY (6371 * acos(cos(radians($${latParam})) * cos(radians(latitude)) * cos(radians(longitude) - radians($${lngParam})) + sin(radians($${latParam})) * sin(radians(latitude)))) ASC`;
      params.push(lat, lng, radius);
    } else {
      query += ` ORDER BY r.created_at DESC `;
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

    const roomResult = await client.query(`
      INSERT INTO rooms (owner_id, name, description, price_per_night, capacity, latitude, longitude, address)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      RETURNING *
    `, [owner_id, name, description, price_per_night, capacity, latitude, longitude, address]);

    const roomId = roomResult.rows[0].id;

    if (images && images.length > 0) {
      for (const url of images) {
        await client.query(
          "INSERT INTO room_images (room_id, image_url) VALUES ($1, $2)",
          [roomId, url]
        );
      }
    }

    if (amenities && amenities.length > 0) {
      for (const serviceName of amenities) {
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
