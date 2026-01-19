const pool = require("../config/db");
const bcrypt = require("bcrypt");
const { generateToken } = require("../utils/jwt");
const logger = require("../utils/logger");

exports.register = async (req, res) => {
  try {
    const { name, email, phone, password, role, business_name, security_question, security_answer } = req.body;

    // Strict Validation
    if (!name || !email || !phone || !password || !security_question || !security_answer) {
      return res.status(400).json({ message: "All fields are required, including security questions." });
    }

    if (role === 'admin' && !business_name) {
      return res.status(400).json({ message: "Business name is required for Admin accounts." });
    }

    const existing = await pool.query("SELECT 1 FROM users WHERE email = $1 OR phone = $2", [email, phone]);
    if (existing.rows.length > 0) {
      return res.status(400).json({ message: "Email or Phone already in use." });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const answerHash = await bcrypt.hash(security_answer.toLowerCase().trim(), 10);
    const userRole = role === 'admin' ? 'admin' : 'client';

    const result = await pool.query(`
      INSERT INTO users (name, email, phone, password_hash, role, business_name, security_question, security_answer_hash)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      RETURNING id, name, email, phone, role
    `, [name, email, phone, passwordHash, userRole, business_name, security_question, answerHash]);

    const user = result.rows[0];
    res.status(201).json({ token: generateToken(user), user });
  } catch (error) {
    logger.error(`Registration Error: ${error.message}`);
    res.status(500).json({ message: "Server error during registration." });
  }
};

exports.loginEmail = async (req, res) => {
  try {
    const { email, password } = req.body;
    const result = await pool.query("SELECT * FROM users WHERE email = $1", [email]);
    if (result.rows.length === 0) return res.status(404).json({ message: "Account not found." });

    const user = result.rows[0];
    const isValid = await bcrypt.compare(password, user.password_hash);
    if (!isValid) return res.status(401).json({ message: "Invalid credentials." });

    res.json({ token: generateToken(user), user });
  } catch (error) { res.status(500).json({ message: "Server error" }); }
};

exports.updateProfile = async (req, res) => {
  try {
    const userId = req.user.id;
    const { name, email, phone, business_name } = req.body;
    const result = await pool.query(`
      UPDATE users SET name=COALESCE($1, name), email=COALESCE($2, email), phone=COALESCE($3, phone), business_name=COALESCE($4, business_name)
      WHERE id=$5 RETURNING *
    `, [name, email, phone, business_name, userId]);
    res.json(result.rows[0]);
  } catch (e) { res.status(500).json({ message: e.message }); }
};
