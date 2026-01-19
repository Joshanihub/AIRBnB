const pool = require("../config/db");

exports.getAllExperiences = async (req, res) => {
  try {
    const { category } = req.query;
    let query = `
      SELECT e.*, COALESCE(json_agg(DISTINCT ei.image_url) FILTER (WHERE ei.image_url IS NOT NULL), '[]') as images
      FROM experiences e
      LEFT JOIN experience_images ei ON e.id = ei.experience_id
      WHERE e.is_active = true
    `;
    const params = [];

    if (category) {
      query += ` AND e.category = $1`;
      params.push(category);
    }

    query += ` GROUP BY e.id ORDER BY e.created_at DESC`;

    const result = await pool.query(query, params);
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getExperienceById = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query(`
      SELECT e.*, COALESCE(json_agg(DISTINCT ei.image_url) FILTER (WHERE ei.image_url IS NOT NULL), '[]') as images
      FROM experiences e
      LEFT JOIN experience_images ei ON e.id = ei.experience_id
      WHERE e.id = $1
      GROUP BY e.id
    `, [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Experience not found" });
    }

    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.createExperience = async (req, res) => {
  const client = await pool.connect();
  try {
    const { name, description, category, price, duration, address, latitude, longitude, images } = req.body;
    await client.query('BEGIN');

    const result = await client.query(`
      INSERT INTO experiences (name, description, category, price, duration, address, latitude, longitude)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      RETURNING *
    `, [name, description, category, price, duration, address, latitude, longitude]);

    const experienceId = result.rows[0].id;

    if (images && images.length > 0) {
      for (const imageUrl of images) {
        await client.query(`INSERT INTO experience_images (experience_id, image_url) VALUES ($1, $2)`, [experienceId, imageUrl]);
      }
    }

    await client.query('COMMIT');
    res.status(201).json(result.rows[0]);
  } catch (error) {
    await client.query('ROLLBACK');
    res.status(500).json({ message: error.message });
  } finally {
    client.release();
  }
};

exports.updateExperience = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description, category, price, duration, address, latitude, longitude } = req.body;

    const result = await pool.query(`
      UPDATE experiences
      SET name = COALESCE($1, name),
          description = COALESCE($2, description),
          category = COALESCE($3, category),
          price = COALESCE($4, price),
          duration = COALESCE($5, duration),
          address = COALESCE($6, address),
          latitude = COALESCE($7, latitude),
          longitude = COALESCE($8, longitude)
      WHERE id = $9
      RETURNING *
    `, [name, description, category, price, duration, address, latitude, longitude, id]);

    if (result.rows.length === 0) return res.status(404).json({ message: "Experience not found" });
    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.deleteExperience = async (req, res) => {
  try {
    const { id } = req.params;
    await pool.query("UPDATE experiences SET is_active = false WHERE id = $1", [id]);
    res.json({ message: "Experience deactivated successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
