const pool = require("../config/db");
const bcrypt = require("bcrypt");
const crypto = require("crypto");

exports.forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;
    const userRes = await pool.query("SELECT id FROM \"User\" WHERE email = $1", [email]);
    if (userRes.rows.length === 0) return res.status(404).json({ message: "User not found" });

    const token = crypto.randomBytes(32).toString("hex");
    const expires = new Date(Date.now() + 3600000); // 1 hour

    await pool.query(
      "INSERT INTO password_resets (user_id, token, expires_at) VALUES ($1, $2, $3)",
      [userRes.rows[0].id, token, expires]
    );

    // In a real app, send email here. For now, return token for testing.
    res.json({ message: "Password reset token generated", reset_token: token });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.resetPassword = async (req, res) => {
  try {
    const { token, newPassword } = req.body;
    const resetRes = await pool.query(
      "SELECT user_id FROM password_resets WHERE token = $1 AND expires_at > NOW()",
      [token]
    );

    if (resetRes.rows.length === 0) return res.status(400).json({ message: "Invalid or expired token" });

    const passwordHash = await bcrypt.hash(newPassword, 10);
    await pool.query("UPDATE \"User\" SET password_hash = $1 WHERE id = $2", [passwordHash, resetRes.rows[0].user_id]);
    await pool.query("DELETE FROM password_resets WHERE token = $1", [token]);

    res.json({ message: "Password has been reset successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getActivityLogs = async (req, res) => {
  try {
    const userId = req.user.id;
    const result = await pool.query(
      "SELECT id, message, status, created_at FROM security_tickets WHERE user_id = $1 ORDER BY created_at DESC LIMIT 50",
      [userId]
    );
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.requestAccountDeletion = async (req, res) => {
  try {
    const userId = req.user.id;
    const token = crypto.randomBytes(32).toString("hex");
    const expires = new Date(Date.now() + 3600000);

    await pool.query(
      "INSERT INTO account_deletions (user_id, token, expires_at) VALUES ($1, $2, $3)",
      [userId, token, expires]
    );

    res.json({ message: "Account deletion requested", deletion_token: token });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.confirmAccountDeletion = async (req, res) => {
  try {
    const { token } = req.body;
    const deletionRes = await pool.query(
      "SELECT user_id FROM account_deletions WHERE token = $1 AND expires_at > NOW()",
      [token]
    );

    if (deletionRes.rows.length === 0) return res.status(400).json({ message: "Invalid or expired token" });

    const userId = deletionRes.rows[0].user_id;
    // Perform data cleanup or anonymization
    await pool.query("UPDATE \"User\" SET is_active = false, email = NULL, phone = NULL WHERE id = $1", [userId]);
    await pool.query("DELETE FROM account_deletions WHERE token = $1", [token]);

    res.json({ message: "Account deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
