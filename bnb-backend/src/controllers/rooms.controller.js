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
      capacity, amenities,
      owner_id, exclude_id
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

    // 3. Owner & Exclude Filtering
    if (owner_id) {
      whereClauses.push(`r.owner_id = $${paramIndex++}`);
      params.push(owner_id);
    }
    if (exclude_id) {
      whereClauses.push(`r.id != $${paramIndex++}`);
      params.push(exclude_id);
    }

    // 4. Availability Filtering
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

    // 5. Base Query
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

    // 6. Amenities & Proximity
    if (amenities) {
      const amenitiesArray = Array.isArray(amenities) ? amenities : [amenities];
      query += ` GROUP BY r.id HAVING ARRAY_AGG(s.name) @> $${paramIndex++}::varchar[] `;
      params.push(amenitiesArray);
    } else {
      query += ` GROUP BY r.id `;
    }

    if (lat && lng) {
      const latParam = paramIndex++;
      const lngParam = paramIndex++;
      const proximityClause = `(6371 * acos(cos(radians($${latParam})) * cos(radians(r.latitude)) * cos(radians(r.longitude) - radians($${lngParam})) + sin(radians($${latParam})) * sin(radians(r.latitude))))`;
      
      if (amenities) {
        query += ` AND ${proximityClause} < $${paramIndex++} `;
      } else {
        query += ` HAVING ${proximityClause} < $${paramIndex++} `;
      }
      params.push(lat, lng, radius);
      query += ` ORDER BY ${proximityClause} ASC`;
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
      SELECT r.*, u.name as owner_name,
             COALESCE(json_agg(DISTINCT ri.image_url) FILTER (WHERE ri.image_url IS NOT NULL), '[]') as images,
             COALESCE(json_agg(DISTINCT s.name) FILTER (WHERE s.name IS NOT NULL), '[]') as amenities
      FROM rooms r
      JOIN users u ON r.owner_id = u.id
      LEFT JOIN room_images ri ON r.id = ri.room_id
      LEFT JOIN room_services rs ON r.id = rs.room_id
      LEFT JOIN services s ON rs.service_id = s.id
      WHERE r.id = $1 AND r.is_active = true
      GROUP BY r.id, u.name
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
// ... rest of file (createRoom, becomeOwner) preserved
