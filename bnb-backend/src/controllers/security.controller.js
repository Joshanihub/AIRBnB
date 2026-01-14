const pool = require("../config/db");
const crypto = require("crypto");
const logger = require("../utils/logger");
const bcrypt = require("bcrypt");

/**
 * Forgot Password - Generate Token
 */
exports.forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;
    const userRes = await pool.query("SELECT id FROM users WHERE email = $1", [email]);
    
    if (userRes.rows.length === 0) {
      // Don't reveal if user exists for security
      return res.json({ message: "If an account exists, a reset link has been sent." });
    }

    const userId = userRes.rows[0].id;
    const token = crypto.randomBytes(32).toString("hex");
    const expiresAt = new Date(Date.now() + 30 * 60 * 1000); // 30 mins

    await pool.query(
      "INSERT INTO password_resets (user_id, token, expires_at) VALUES ($1, $2, $3)",
      [userId, token, expiresAt]
    );

    // 🚨 In production: Send real email with token
    console.log(`\n--- [PASSWORD RESET] ---\nEmail: ${email}\nToken: ${token}\n------------------------\n`);

    res.json({ message: "If an account exists, a reset link has been sent." });
  } catch (error) {
    logger.error(`Forgot Password Error: ${error.message}`);
    res.status(500).json({ message: "Internal server error" });
  }
};

/**
 * Reset Password
 */
exports.resetPassword = async (req, res) => {
  try {
    const { token, newPassword } = req.body;
    
    const resetRes = await pool.query(
      "SELECT * FROM password_resets WHERE token = $1 AND expires_at > NOW() LIMIT 1",
      [token]
    );

    if (resetRes.rows.length === 0) {
      return res.status(400).json({ message: "Invalid or expired token" });
    }

    const { user_id } = resetRes.rows[0];
    const passwordHash = await bcrypt.hash(newPassword, 10);

    await pool.query("UPDATE users SET password_hash = $1 WHERE id = $2", [passwordHash, user_id]);
    await pool.query("DELETE FROM password_resets WHERE user_id = $1", [user_id]);

    res.json({ message: "Password updated successfully" });
  } catch (error) {
    logger.error(`Reset Password Error: ${error.message}`);
    res.status(500).json({ message: "Internal server error" });
  }
};

/**
 * Account Deletion Flow
 */
exports.requestAccountDeletion = async (req, res) => {
  try {
    const userId = req.user.id;
    const token = crypto.randomBytes(32).toString("hex");
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000); // 15 mins

    await pool.query(
      "INSERT INTO account_deletions (user_id, token, expires_at) VALUES ($1, $2, $3)",
      [userId, token, expiresAt]
    );

    // 🚨 Real world: Send confirmation link to email/phone
    console.log(`\n--- [ACCOUNT DELETION] ---\nUser ID: ${userId}\nToken: ${token}\n--------------------------\n`);

    res.json({ message: "Confirmation link sent to your registered contact method." });
  } catch (error) {
    logger.error(`Request Deletion Error: ${error.message}`);
    res.status(500).json({ message: "Internal server error" });
  }
};

exports.confirmAccountDeletion = async (req, res) => {
  try {
    const { token } = req.body;
    const delRes = await pool.query(
      "SELECT * FROM account_deletions WHERE token = $1 AND expires_at > NOW()",
      [token]
    );

    if (delRes.rows.length === 0) {
      return res.status(400).json({ message: "Invalid or expired deletion token" });
    }

    const { user_id } = delRes.rows[0];
    
    // Permanent Deletion (linked records cascade or handle cleanup)
    await pool.query("DELETE FROM users WHERE id = $1", [user_id]);
    
    res.json({ message: "Your account has been permanently deleted." });
  } catch (error) {
    logger.error(`Confirm Deletion Error: ${error.message}`);
    res.status(500).json({ message: "Internal server error" });
  }
};
