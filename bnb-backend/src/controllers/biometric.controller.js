const pool = require("../config/db");
const { generateToken } = require("../utils/jwt");
const logger = require("../utils/logger");

/**
 * Enroll Biometrics (Link device token to user account)
 */
exports.enrollBiometrics = async (req, res) => {
  try {
    const userId = req.user.id;
    const { biometricToken } = req.body;

    if (!userId || !biometricToken) {
      return res.status(400).json({ message: 'User ID and Biometric Token are required' });
    }

    await pool.query(
      "UPDATE \"User\" SET biometric_token = $1 WHERE id = $2",
      [biometricToken, userId]
    );

    res.json({ success: true, message: 'Biometrics enrolled successfully' });
  } catch (error) {
    logger.error(`Biometric Enrollment Error: ${error.message}`);
    res.status(500).json({ message: 'Failed to enroll biometrics' });
  }
};

/**
 * Biometric Login
 */
exports.loginBiometrics = async (req, res) => {
  try {
    const { email, biometricToken } = req.body;

    const result = await pool.query(
      "SELECT * FROM \"User\" WHERE email = $1 AND biometric_token = $2",
      [email, biometricToken]
    );

    if (result.rows.length === 0) {
      return res.status(401).json({ message: 'Biometric verification failed' });
    }

    const user = result.rows[0];
    const token = generateToken(user);

    res.json({
      token,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role
      }
    });
  } catch (error) {
    logger.error(`Biometric Login Error: ${error.message}`);
    res.status(500).json({ message: 'Internal server error' });
  }
};
