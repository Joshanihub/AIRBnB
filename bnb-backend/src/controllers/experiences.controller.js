const pool = require("../config/db");

exports.getAllExperiences = async (req, res) => {
  try {
    const { category } = req.query;
    let query = `
      SELECT e.*, array_agg(ei.image_url) as images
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
      SELECT e.*, array_agg(ei.image_url) as images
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
  try {
    const { name, description, category, price, duration, address, latitude, longitude, images } = req.body;

    const result = await pool.query(`
      INSERT INTO experiences (name, description, category, price, duration, address, latitude, longitude)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      RETURNING *
    `, [name, description, category, price, duration, address, latitude, longitude]);

    const experienceId = result.rows[0].id;

    if (images && images.length > 0) {
      for (const imageUrl of images) {
        await pool.query(`
          INSERT INTO experience_images (experience_id, image_url)
          VALUES ($1, $2)
        `, [experienceId, imageUrl]);
      }
    }

    res.status(201).json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
