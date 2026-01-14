const pool = require("../config/db");
const logger = require("../utils/logger");

/**
 * Get notifications for the logged-in user
 */
exports.getNotifications = async (req, res) => {
  try {
    const userId = req.user.id;
    const result = await pool.query(
      "SELECT * FROM notifications WHERE user_id = $1 ORDER BY created_at DESC",
      [userId]
    );
    res.json(result.rows);
  } catch (error) {
    console.error("NOTIFICATION ERROR:", error.message); // This will show in your terminal
    res.status(500).json({ message: error.message }); // This will show in your browser
  }
};

/**
 * Mark a single notification as read
 */
exports.markAsRead = async (req, res) => {
  try {
    const userId = req.user.id;
    const { id } = req.params;
    await pool.query(
      "UPDATE notifications SET is_read = true WHERE id = $1 AND user_id = $2",
      [id, userId]
    );
    res.json({ message: "Notification marked as read" });
  } catch (error) {
    logger.error(`Mark Notification Error: ${error.message}`);
    res.status(500).json({ message: "Internal server error" });
  }
};

/**
 * Mark all notifications as read for the user
 */
exports.markAllAsRead = async (req, res) => {
  try {
    const userId = req.user.id;
    await pool.query(
      "UPDATE notifications SET is_read = true WHERE user_id = $1",
      [userId]
    );
    res.json({ message: "All notifications marked as read" });
  } catch (error) {
    logger.error(`Mark All Read Error: ${error.message}`);
    res.status(500).json({ message: "Internal server error" });
  }
};

/**
 * Helper to create system notifications
 * This would be called internally by other controllers
 */
exports.createNotification = async (userId, type, title, message, redirectUrl = null) => {
  try {
    await pool.query(
      "INSERT INTO notifications (user_id, type, title, message, redirect_url) VALUES ($1, $2, $3, $4, $5)",
      [userId, type, title, message, redirectUrl]
    );
  } catch (error) {
    logger.error(`Create Notification Internal Error: ${error.message}`);
  }
};
