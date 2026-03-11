import { Router } from 'express';
import * as favoritesController from '../controllers/favorites.controller.js';
import { authenticate as authMiddleware } from '../middleware/auth.middleware.js';

const router = Router();

router.get("/", authMiddleware, favoritesController.getFavorites);
router.post("/", authMiddleware, favoritesController.addFavorite);
router.delete("/:type/:id", authMiddleware, favoritesController.removeFavorite);

export default router;
