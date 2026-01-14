const express = require("express");
const router = express.Router();
const authController = require("../controllers/auth.controller");
const authMiddleware = require("../middleware/auth.middleware");

router.post("/register", authController.register);
router.post("/phone/request-otp", authController.requestOtp);
router.post("/phone/verify", authController.verifyOtp);
router.post("/email/login", authController.loginEmail);

router.get("/protected", authMiddleware, (req, res) => {
  res.json({
    message: "You are authenticated",
    user: req.user
  });
});

module.exports = router;
