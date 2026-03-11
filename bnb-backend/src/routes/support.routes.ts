import { Router } from 'express';
import * as supportController from '../controllers/support.controller.js';
import { authenticate as auth } from '../middleware/auth.middleware.js';

const router = Router();

router.get('/help/search', supportController.searchHelpCenter);
router.post('/tickets', auth, supportController.createTicket);
router.get('/tickets/my', auth, supportController.getMyTickets);
router.post('/safety-report', auth, supportController.reportSafetyIssue);
// Disputes
router.post('/disputes', auth, supportController.createDispute);
router.get('/disputes', auth, supportController.getMyDisputes);

export default router;
