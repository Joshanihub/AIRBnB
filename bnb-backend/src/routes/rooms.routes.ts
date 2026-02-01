import { Router } from 'express';
import * as roomsController from '../controllers/rooms.controller';
import { authMiddleware } from '../middleware/auth.middleware';

const router = Router();

router.get("/", roomsController.getAllRooms);
router.get("/saved", authMiddleware, roomsController.getSavedRooms);
router.get("/:id", roomsController.getRoomById);

router.post("/", authMiddleware, roomsController.createRoom);
router.post("/:id/publish", authMiddleware, roomsController.publishRoom);
router.post("/:id/save", authMiddleware, roomsController.toggleSaveRoom);

router.post("/become-owner", authMiddleware, roomsController.becomeOwner);

export default router;
