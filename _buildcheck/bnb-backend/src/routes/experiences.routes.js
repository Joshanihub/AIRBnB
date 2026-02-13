const express = require("express");
const router = express.Router();
const experiencesController = require("../controllers/experiences.controller");
const auth = require("../middleware/auth.middleware");
const role = require("../middleware/role.middleware");

router.get("/", experiencesController.getAllExperiences);
router.get("/:id", experiencesController.getExperienceById);

// Admin only routes for managing experiences
router.post("/", auth, role("admin"), experiencesController.createExperience);
router.patch("/:id", auth, role("admin"), experiencesController.updateExperience);
router.delete("/:id", auth, role("admin"), experiencesController.deleteExperience);

module.exports = router;
