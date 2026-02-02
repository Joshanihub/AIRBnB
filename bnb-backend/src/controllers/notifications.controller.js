const prisma = require("../config/db");
const logger = require("../utils/logger");

/**
 * Get notifications for the logged-in user
 */
exports.getNotifications = async (req, res) => {
  try {
    const userId = req.user.id;
    const notifications = await prisma.notification.findMany({
      where: { user_id: userId },
      orderBy: { created_at: 'desc' }
    });
    res.json(notifications);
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
    await prisma.notification.updateMany({
      where: { id: parseInt(id), user_id: userId },
      data: { is_read: true }
    });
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
    await prisma.notification.updateMany({
      where: { user_id: userId },
      data: { is_read: true }
    });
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
    await prisma.notification.create({
      data: { user_id: userId, type, title, message, redirect_url: redirectUrl }
    });
  } catch (error) {
    logger.error(`Create Notification Internal Error: ${error.message}`);
  }
};
