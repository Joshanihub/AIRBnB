import { Router } from 'express';
import * as roomsController from '../controllers/rooms.controller';
import auth from '../middleware/auth.middleware';
import role from '../middleware/role.middleware';

const router = Router();

router.get("/", roomsController.getAllRooms);
router.get("/:id", roomsController.getRoomById);

// Admin/Owner only
router.post("/", auth, role("admin"), roomsController.createRoom);
router.patch("/:id/publish", auth, role("admin"), roomsController.publishRoom);
router.post("/become-owner", auth, roomsController.becomeOwner);

export default router;
