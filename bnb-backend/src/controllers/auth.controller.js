const pool = require("../config/db");
const bcrypt = require("bcrypt");
const { generateToken } = require("../utils/jwt");

const OTP_EXPIRY_MINUTES = 5;

/**
 * REQUEST OTP
 */
exports.requestOtp = async (req, res) => {
  const { phone } = req.body;

  if (!phone) {
    return res.status(400).json({ message: "Phone number required" });
  }

  // Generate 6-digit OTP
  const otp = Math.floor(100000 + Math.random() * 900000).toString();
  const otpHash = await bcrypt.hash(otp, 10);

  const expiresAt = new Date();
  expiresAt.setMinutes(expiresAt.getMinutes() + OTP_EXPIRY_MINUTES);

  // Remove old OTPs
  await pool.query("DELETE FROM otps WHERE phone = $1", [phone]);

  // Save OTP
  await pool.query(
    "INSERT INTO otps (phone, otp_hash, expires_at) VALUES ($1, $2, $3)",
    [phone, otpHash, expiresAt]
  );

  // 🚨 For now: log OTP instead of sending SMS
  console.log(`OTP for ${phone}: ${otp}`);

  res.json({ message: "OTP sent successfully" });
};

/**
 * VERIFY OTP
 */
exports.verifyOtp = async (req, res) => {
  const { phone, otp } = req.body;

  if (!phone || !otp) {
    return res.status(400).json({ message: "Phone and OTP required" });
  }

  const otpResult = await pool.query(
    "SELECT * FROM otps WHERE phone = $1 ORDER BY created_at DESC LIMIT 1",
    [phone]
  );

  if (otpResult.rows.length === 0) {
    return res.status(400).json({ message: "OTP not found" });
  }

  const record = otpResult.rows[0];

  if (new Date() > record.expires_at) {
    return res.status(400).json({ message: "OTP expired" });
  }

  const isValid = await bcrypt.compare(otp, record.otp_hash);

  if (!isValid) {
    return res.status(400).json({ message: "Invalid OTP" });
  }

  // Find or create user
  let userResult = await pool.query(
    "SELECT * FROM users WHERE phone = $1",
    [phone]
  );

  let user;

  if (userResult.rows.length === 0) {
    const newUser = await pool.query(
      "INSERT INTO users (phone, role) VALUES ($1, 'client') RETURNING *",
      [phone]
    );
    user = newUser.rows[0];
  } else {
    user = userResult.rows[0];
  }

  // Clean up OTP
  await pool.query("DELETE FROM otps WHERE phone = $1", [phone]);

  // Generate JWT
  const token = generateToken(user);

  res.json({
    token,
    user: {
      id: user.id,
      phone: user.phone,
      role: user.role
    }
  });
};
