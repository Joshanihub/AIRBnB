import { Router } from 'express';
import * as SupportController from '../controllers/support.controller.js';
import * as HostingController from '../controllers/hosting.controller.js';
import * as BookingController from '../controllers/booking.journey.controller.js';
import * as BrandController from '../controllers/brand.controller.js';
import { authenticate as auth } from '../middleware/auth.middleware.js';
import { role } from '../middleware/role.middleware.js';

const router = Router();

// --- SUPPORT & TRUST ---
router.post('/support/tickets', auth, SupportController.createTicket);
router.get('/support/tickets/my', auth, SupportController.getMyTickets);
router.post('/support/safety-report', auth, SupportController.reportSafetyIssue);
router.get('/support/help/search', SupportController.searchHelpCenter);

// --- HOSTING PIPELINES ---
router.post('/hosting/stay', auth, HostingController.createStayListing);
router.post('/hosting/experience', auth, HostingController.createExperienceListing);
router.get('/hosting/analytics', auth, role('HOST'), HostingController.getHostAnalytics);

// --- BOOKING JOURNEY ---
router.post('/bookings/calculate-price', BookingController.calculatePrice);
router.post('/bookings/reserve', auth, BookingController.createReservation);
router.post('/bookings/review', auth, BookingController.submitReview);

// --- BRAND & DISCOVERY ---
router.get('/brand/pages/:pageSlug', BrandController.getBrandPageContent);
router.get('/brand/releases', BrandController.getLatestReleases);
router.get('/brand/gift-cards', BrandController.getGiftCards);

export default router;
