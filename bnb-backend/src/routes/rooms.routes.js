const express = require("express");
const router = express.Router();
const auth = require("../middleware/auth.middleware");
const role = require("../middleware/role.middleware");
const roomsController = require("../controllers/rooms.controller");

router.get("/", roomsController.getAllRooms);
router.post("/", auth, role("admin"), roomsController.createRoom);
router.post("/become-owner", auth, roomsController.becomeOwner);
router.get("/:id", roomsController.getRoomById);

module.exports = router;
