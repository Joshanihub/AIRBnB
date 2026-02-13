const pool = require("../config/db");
const logger = require("../utils/logger");

/**
 * Generate a referral code for a user
 */
const generateReferralCode = (userId) => {
  return `BNB-${userId}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`;
};

/**
 * Create a referral
 */
exports.createReferral = async (req, res) => {
  try {
    const { referee_contact } = req.body;
    const userId = req.user.id;

    if (!referee_contact) {
      return res.status(400).json({ message: "Referee contact required" });
    }

    const referralCode = generateReferralCode(userId);

    const result = await pool.query(
      "INSERT INTO referrals (referrer_id, referee_contact, referral_code) VALUES ($1, $2, $3) RETURNING *",
      [userId, referee_contact, referralCode]
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    logger.error(`Create Referral Error: ${error.message}`);
    res.status(500).json({ message: "Internal server error" });
  }
};

/**
 * Get user's referrals
 */
exports.getMyReferrals = async (req, res) => {
  try {
    const userId = req.user.id;
    const result = await pool.query(
      "SELECT * FROM referrals WHERE referrer_id = $1",
      [userId]
    );
    res.json(result.rows);
  } catch (error) {
    logger.error(`Get My Referrals Error: ${error.message}`);
    res.status(500).json({ message: "Internal server error" });
  }
};

/**
 * OFFERS (Admin CRUD)
 */
exports.createOffer = async (req, res) => {
  try {
    const { type, discount_percent, valid_until } = req.body;
    const ownerId = req.user.id;

    const result = await pool.query(
      "INSERT INTO offers (owner_id, type, discount_percent, valid_until) VALUES ($1, $2, $3, $4) RETURNING *",
      [ownerId, type, discount_percent, valid_until]
    );
    res.status(201).json(result.rows[0]);
  } catch (error) {
    logger.error(`Create Offer Error: ${error.message}`);
    res.status(500).json({ message: "Internal server error" });
  }
};

exports.getActiveOffers = async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT * FROM offers WHERE is_active = true AND (valid_until > NOW() OR valid_until IS NULL)"
    );
    res.json(result.rows);
  } catch (error) {
    logger.error(`Get Offers Error: ${error.message}`);
    res.status(500).json({ message: "Internal server error" });
  }
};

/**
 * Get reminder candidates (Admin only)
 */
exports.getReminderCandidates = async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT u.id, u.name, u.email, u.phone
      FROM "User" u
      LEFT JOIN bookings b ON u.id = b.user_id
      WHERE u.role = 'client'
      GROUP BY u.id
      HAVING MAX(b.created_at) < NOW() - INTERVAL '30 days'
         OR MAX(b.created_at) IS NULL;
    `);
    res.json(result.rows);
  } catch (error) {
    logger.error(`Get Reminder Candidates Error: ${error.message}`);
    res.status(500).json({ message: "Internal server error" });
  }
};
