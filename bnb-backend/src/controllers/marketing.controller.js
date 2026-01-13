const pool = require("../config/db");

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

    // 🚨 In real-world: Send SMS/Email to referee with the code
    console.log(`Referral sent to ${referee_contact}. Code: ${referralCode}`);

    res.status(201).json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ message: error.message });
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
    res.status(500).json({ message: error.message });
  }
};

/**
 * Get reminder candidates (Admin only)
 */
exports.getReminderCandidates = async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT u.id, u.name, u.email, u.phone
      FROM users u
      LEFT JOIN bookings b ON u.id = b.user_id
      WHERE u.role = 'client'
      GROUP BY u.id
      HAVING MAX(b.created_at) < NOW() - INTERVAL '30 days'
         OR MAX(b.created_at) IS NULL;
    `);
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
