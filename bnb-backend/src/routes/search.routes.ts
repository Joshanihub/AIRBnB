import { Router } from 'express';
import * as searchController from '../controllers/search.controller';

const router = Router();

router.get("/", searchController.searchRooms);
router.get("/suggestions", searchController.getSuggestions);
router.get("/destinations", searchController.getPopularDestinations);

export default router;
