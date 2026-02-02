const express = require("express");
const router = express.Router();
const authController = require("../controllers/auth.controller");
const securityController = require("../controllers/security.controller");
const biometricController = require("../controllers/biometric.controller");
const authMiddleware = require("../middleware/auth.middleware");

router.post("/register", authController.register);
router.post("/login", authController.login);
router.post("/refresh-token", authController.refreshToken);
router.post("/logout", authController.logout);
router.get("/me", authMiddleware, authController.getMe);
router.post("/google/login", authController.googleAuth);
router.post("/phone/request-otp", authController.requestOtp);
router.post("/phone/verify", authController.verifyOtp);
router.post("/email/login", authController.loginEmail);
router.post("/biometric/login", biometricController.loginBiometrics);
router.post("/biometric/enroll", authMiddleware, biometricController.enrollBiometrics);

// Profile & Security CRUD
router.patch("/profile", authMiddleware, authController.updateProfile);
router.patch("/profile/picture", authMiddleware, authController.updateProfilePicture);
router.get("/security-question", authController.getSecurityQuestion);
router.post("/verify-challenge", authController.verifySecurityAnswer);

// Password Management
router.post("/forgot-password", securityController.forgotPassword);
router.post("/reset-password", securityController.resetPassword);
router.post("/delete-account", authMiddleware, securityController.requestAccountDeletion);
router.post("/confirm-deletion", securityController.confirmAccountDeletion);

router.get("/protected", authMiddleware, (req, res) => {
  res.json({ message: "You are authenticated", user: req.user });
});

module.exports = router;
