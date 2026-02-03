import { Router } from 'express';
import * as roomsController from '../controllers/rooms.controller';
import * as amenitiesController from '../controllers/amenities.controller';
import authMiddleware from '../middleware/auth.middleware';
import { requireFeature } from '../middleware/subscription.middleware';

const router = Router();

router.get("/", roomsController.getAllRooms);
router.get("/featured", roomsController.getFeaturedRooms);
router.get("/saved", authMiddleware, roomsController.getSavedRooms);

// Public amenities endpoint for filtering
router.get("/amenities", amenitiesController.getAmenities);

router.get("/:id", roomsController.getRoomById);

router.post("/", authMiddleware, requireFeature('BASIC_LISTING'), roomsController.createRoom);
router.post("/:id/publish", authMiddleware, roomsController.publishRoom);
router.post("/:id/save", authMiddleware, roomsController.toggleSaveRoom);

// Smart Hosting APIs - Gated
router.get("/:id/smart-pricing", authMiddleware, requireFeature('SMART_PRICING'), roomsController.getSmartPricing);

router.post("/become-owner", authMiddleware, roomsController.becomeOwner);

export default router;
