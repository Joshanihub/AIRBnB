const express = require("express");
const router = express.Router();
const auth = require("../middleware/auth.middleware");
const { role } = require("../middleware/role.middleware");
const marketingController = require("../controllers/marketing.controller");

router.post("/referrals", auth, marketingController.createReferral);
router.get("/referrals/my", auth, marketingController.getMyReferrals);

// Admin only
router.get("/reminders/candidates", auth, role("admin"), marketingController.getReminderCandidates);

module.exports = router;
