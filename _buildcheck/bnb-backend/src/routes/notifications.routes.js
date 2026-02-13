const express = require("express");
const router = express.Router();
const auth = require("../middleware/auth.middleware");
const notificationsController = require("../controllers/notifications.controller");

router.get("/", auth, notificationsController.getNotifications);
router.patch("/:id/read", auth, notificationsController.markAsRead);
router.patch("/read-all", auth, notificationsController.markAllAsRead);

module.exports = router;
