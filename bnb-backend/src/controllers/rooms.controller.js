const pool = require("../config/db");
const logger = require("../utils/logger");

/**
 * Get all rooms (with pagination, availability, location, price, capacity, and amenities filtering)
 */
exports.getAllRooms = async (req, res) => {
  try {
    const {
      lat, lng, radius = 50,
      check_in, check_out,
      min_price, max_price,
      capacity, amenities,
      owner_id, exclude_id,
      search,
      page = 1,
      limit = 12
    } = req.query;

    const offset = (page - 1) * limit;
    let whereClauses = ["r.is_active = true"];
    let params = [];
    let paramIndex = 1;

    // 1. Search Query (Case-insensitive)
    if (search) {
      whereClauses.push(`(r.name ILIKE $${paramIndex} OR r.address ILIKE $${paramIndex})`);
      params.push(`%${search}%`);
      paramIndex++;
    }

    // 2. Price Filtering
    if (min_price) {
      whereClauses.push(`r.price_per_night >= $${paramIndex++}`);
      params.push(min_price);
    }
    if (max_price) {
      whereClauses.push(`r.price_per_night <= $${paramIndex++}`);
      params.push(max_price);
    }

    // 3. Capacity Filtering
    if (capacity) {
      whereClauses.push(`r.capacity >= $${paramIndex++}`);
      params.push(capacity);
    }

    // 4. Owner & Exclude Filtering
    if (owner_id) {
      whereClauses.push(`r.owner_id = $${paramIndex++}`);
      params.push(owner_id);
    }
    if (exclude_id) {
      whereClauses.push(`r.id != $${paramIndex++}`);
      params.push(exclude_id);
    }

    // 5. Availability Filtering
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

    // 6. Base Query with Grouping
    let query = `
      SELECT r.*,
             COALESCE(json_agg(DISTINCT ri.image_url) FILTER (WHERE ri.image_url IS NOT NULL), '[]') as images,
             COALESCE(json_agg(DISTINCT s.name) FILTER (WHERE s.name IS NOT NULL), '[]') as amenities_list,
             COUNT(*) OVER() as total_count
      FROM rooms r
      LEFT JOIN room_images ri ON r.id = ri.room_id
      LEFT JOIN room_services rs ON r.id = rs.room_id
      LEFT JOIN services s ON rs.service_id = s.id
      WHERE ${whereClauses.join(" AND ")}
    `;

    // 7. Amenities Filtering (Must have ALL requested amenities)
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

    // 8. Proximity & Sorting
    if (lat && lng) {
      const latP = paramIndex++;
      const lngP = paramIndex++;
      const radP = paramIndex++;
      const proximity = `(6371 * acos(cos(radians($${latP})) * cos(radians(r.latitude)) * cos(radians(r.longitude) - radians($${lngP})) + sin(radians($${latP})) * sin(radians(r.latitude))))`;
      
      if (amenities) {
        query += ` AND ${proximity} < $${radP} `;
      } else {
        query += ` HAVING ${proximity} < $${radP} `;
      }
      params.push(lat, lng, radius);
      query += ` ORDER BY ${proximity} ASC `;
    } else {
      query += ` ORDER BY r.created_at DESC `;
    }

    // 9. Pagination
    query += ` LIMIT $${paramIndex++} OFFSET $${paramIndex++} `;
    params.push(limit, offset);

    const result = await pool.query(query, params);
    res.json({
      data: result.rows,
      meta: {
        total: parseInt(result.rows[0]?.total_count || 0),
        page: parseInt(page),
        limit: parseInt(limit)
      }
    });
  } catch (error) {
    logger.error(`Get All Rooms Error: ${error.message}`);
    res.status(500).json({ message: "Search failed. Please refine your criteria." });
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
      return res.status(404).json({ message: "Stay not found" });
    }

    res.json(result.rows[0]);
  } catch (error) {
    logger.error(`Get Room By ID Error: ${error.message}`);
    res.status(500).json({ message: "Could not retrieve stay details." });
  }
};

/**
 * Create a new Room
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
    res.status(500).json({ message: "Failed to publish stay. Please try again." });
  } finally {
    client.release();
  }
};

/**
 * Update an existing room
 */
exports.updateRoom = async (req, res) => {
  const client = await pool.connect();
  try {
    const { id } = req.params;
    const owner_id = req.user.id;
    const {
      name, description, price_per_night, capacity,
      latitude, longitude, address, is_active
    } = req.body;

    const result = await client.query(`
      UPDATE rooms
      SET name = COALESCE($1, name),
          description = COALESCE($2, description),
          price_per_night = COALESCE($3, price_per_night),
          capacity = COALESCE($4, capacity),
          latitude = COALESCE($5, latitude),
          longitude = COALESCE($6, longitude),
          address = COALESCE($7, address),
          is_active = COALESCE($8, is_active)
      WHERE id = $9 AND owner_id = $10
      RETURNING *
    `, [name, description, price_per_night, capacity, latitude, longitude, address, is_active, id, owner_id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Stay not found or not authorized" });
    }

    res.json(result.rows[0]);
  } catch (error) {
    logger.error(`Update Room Error: ${error.message}`);
    res.status(500).json({ message: "Failed to update stay. Please try again." });
  } finally {
    client.release();
  }
};

/**
 * Soft delete a room
 */
exports.deleteRoom = async (req, res) => {
  try {
    const { id } = req.params;
    const owner_id = req.user.id;

    const result = await pool.query(`
      UPDATE rooms
      SET is_active = false
      WHERE id = $1 AND owner_id = $2
      RETURNING id
    `, [id, owner_id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Stay not found or not authorized" });
    }

    res.json({ message: "Stay deactivated successfully" });
  } catch (error) {
    logger.error(`Delete Room Error: ${error.message}`);
    res.status(500).json({ message: "Failed to deactivate stay." });
  }
};

/**
 * Become a BnB Owner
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
    res.status(500).json({ message: "Upgrade failed. Please try again later." });
  }
};
