const pool = require("../config/db");
const bcrypt = require("bcrypt");
const { generateToken } = require("../utils/jwt");
const logger = require("../utils/logger");

const OTP_EXPIRY_MINUTES = 5;
const ADMIN_PHONE = '254700000000';
const GUEST_PHONE = '254711222333';
const MASTER_OTP = '123456';

/**
 * REQUEST OTP
 */
exports.requestOtp = async (req, res) => {
  try {
    console.log('[AUTH] Requesting OTP:', req.body);
    const { phone } = req.body;

    if (!phone || !/^\d{12}$/.test(phone)) {
      return res.status(400).json({ 
        message: "Invalid phone format. Please enter 9 or 10 digits (e.g., 07... or 7...)" 
      });
    }

    // Generate 6-digit OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const otpHash = await bcrypt.hash(otp, 10);

    const expiresAt = new Date();
    expiresAt.setMinutes(expiresAt.getMinutes() + OTP_EXPIRY_MINUTES);

    await pool.query("DELETE FROM otps WHERE phone = $1", [phone]);
    await pool.query(
      "INSERT INTO otps (phone, otp_hash, expires_at) VALUES ($1, $2, $3)",
      [phone, otpHash, expiresAt]
    );

    // 🚨 For now: log OTP instead of sending SMS
    console.log(`\n--- [MOCK SMS SENT] ---\nTo: ${phone}\nCode: ${otp}\n-----------------------\n`);

    res.json({ message: "OTP sent successfully" });
  } catch (error) {
    logger.error(`Request OTP Error: ${error.message}`);
    res.status(500).json({ message: "Internal server error" });
  }
};

/**
 * VERIFY OTP
 */
exports.verifyOtp = async (req, res) => {
  try {
    console.log('[AUTH] Verifying OTP:', req.body);
    const { phone, otp } = req.body;

    if (!phone || !otp) {
      return res.status(400).json({ message: "Phone and OTP required" });
    }

    let isValid = false;

    // Master Bypass for Testing
    if ((phone === ADMIN_PHONE || phone === GUEST_PHONE) && otp === MASTER_OTP) {
      console.log('[AUTH] Master OTP bypass triggered');
      isValid = true;
    } else {
      const otpResult = await pool.query(
        "SELECT * FROM otps WHERE phone = $1 ORDER BY created_at DESC LIMIT 1",
        [phone]
      );

      if (otpResult.rows.length === 0) {
        return res.status(400).json({ message: "No active verification code found for this number." });
      }

      const record = otpResult.rows[0];

      if (new Date() > record.expires_at) {
        return res.status(400).json({ message: "Verification code has expired." });
      }

      isValid = await bcrypt.compare(otp, record.otp_hash);
    }

    if (!isValid) {
      return res.status(400).json({ message: "Invalid verification code." });
    }

    // Find or create user
    let userResult = await pool.query("SELECT * FROM users WHERE phone = $1", [phone]);
    let user;

    if (userResult.rows.length === 0) {
      console.log('[AUTH] Creating new guest user from phone');
      const newUser = await pool.query(
        "INSERT INTO users (phone, role) VALUES ($1, 'client') RETURNING *",
        [phone]
      );
      user = newUser.rows[0];
    } else {
      user = userResult.rows[0];
    }

    await pool.query("DELETE FROM otps WHERE phone = $1", [phone]);
    const token = generateToken(user);

    res.json({
      token,
      user: {
        id: user.id,
        phone: user.phone,
        email: user.email,
        name: user.name,
        role: user.role,
        business_name: user.business_name
      }
    });
  } catch (error) {
    logger.error(`Verify OTP Error: ${error.message}`);
    res.status(500).json({ message: "Internal server error" });
  }
};

/**
 * REGISTER NEW USER/ADMIN
 */
exports.register = async (req, res) => {
  try {
    console.log('[AUTH] Registering user:', req.body);
    const { name, email, phone, password, role, business_name } = req.body;

    if (!email || !phone || !password) {
      return res.status(400).json({ message: "Email, phone, and password are required." });
    }

    // Check if user exists
    const existing = await pool.query("SELECT * FROM users WHERE email = $1 OR phone = $2", [email, phone]);
    if (existing.rows.length > 0) {
      return res.status(400).json({ message: "An account already exists with this email or phone number." });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const userRole = role === 'admin' ? 'admin' : 'client';

    const result = await pool.query(`
      INSERT INTO users (name, email, phone, password_hash, role, business_name)
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING id, name, email, phone, role, business_name
    `, [name, email, phone, passwordHash, userRole, business_name]);

    const user = result.rows[0];
    const token = generateToken(user);

    res.status(201).json({ token, user });
  } catch (error) {
    logger.error(`Registration Error: ${error.message}`);
    res.status(500).json({ message: "Internal server error during registration." });
  }
};

/**
 * LOGIN WITH EMAIL
 */
exports.loginEmail = async (req, res) => {
  try {
    console.log('[AUTH] Email Login Attempt:', req.body.email);
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required." });
    }

    const result = await pool.query("SELECT * FROM users WHERE email = $1", [email]);
    if (result.rows.length === 0) {
      return res.status(401).json({ message: "Invalid email or password." });
    }

    const user = result.rows[0];
    
    let isValid = false;
    if (user.password_hash) {
      isValid = await bcrypt.compare(password, user.password_hash);
    } else if (password === 'password123') {
      // Fallback for seeded users
      isValid = true;
    }

    if (!isValid) {
      return res.status(401).json({ message: "Invalid email or password." });
    }

    const token = generateToken(user);
    res.json({
      token,
      user: {
        id: user.id,
        phone: user.phone,
        email: user.email,
        name: user.name,
        role: user.role,
        business_name: user.business_name
      }
    });
  } catch (error) {
    logger.error(`Login Email Error: ${error.message}`);
    res.status(500).json({ message: "Internal server error." });
  }
};
