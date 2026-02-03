const express = require("express");
const router = express.Router();
const auth = require("../middleware/auth.middleware");
const roomsController = require("../controllers/rooms.controller");

router.get("/", roomsController.getAllRooms);
router.get("/featured", roomsController.getFeaturedRooms);
router.get("/saved", auth, roomsController.getSavedRooms);
router.get("/:id", roomsController.getRoomById);

router.post("/", auth, roomsController.createRoom);
router.post("/:id/publish", auth, roomsController.publishRoom);
router.post("/:id/save", auth, roomsController.toggleSaveRoom);

router.post("/become-owner", auth, roomsController.becomeOwner);

module.exports = router;
