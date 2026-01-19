const pool = require("../config/db");
const bcrypt = require("bcrypt");

exports.getDashboardStats = async (req, res) => {
  try {
    const revenue = await pool.query("SELECT SUM(total_amount) FROM bookings WHERE status = 'paid'");
    const bookings = await pool.query("SELECT COUNT(*) FROM bookings");
    const users = await pool.query("SELECT COUNT(*) FROM users WHERE role = 'client'");
    
    res.json({
      monthlyRevenue: revenue.rows[0].sum || 0,
      totalBookings: bookings.rows[0].count,
      activeClients: users.rows[0].count
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.createUser = async (req, res) => {
  try {
    const { name, email, phone, role, password, business_name, security_question, security_answer } = req.body;
    
    if (!name || !email || !phone || !role) {
      return res.status(400).json({ message: "Name, email, phone and role are required." });
    }

    const existing = await pool.query("SELECT 1 FROM users WHERE email = $1 OR phone = $2", [email, phone]);
    if (existing.rows.length > 0) return res.status(400).json({ message: "User already exists" });

    const passwordHash = await bcrypt.hash(password || 'Temporary123!', 10);
    const question = security_question || "What was your first pet's name?";
    const answerHash = await bcrypt.hash((security_answer || "Goldie").toLowerCase().trim(), 10);

    const result = await pool.query(`
      INSERT INTO users (name, email, phone, role, password_hash, business_name, security_question, security_answer_hash)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      RETURNING id, name, email, role
    `, [name, email, phone, role, passwordHash, business_name, question, answerHash]);

    res.status(201).json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getAllUsers = async (req, res) => {
  try {
    const result = await pool.query("SELECT id, name, email, phone, role, created_at FROM users ORDER BY created_at DESC");
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
