import { Router } from 'express';
import * as adminController from '../controllers/admin.controller.js';
import * as outcomeCategoriesController from '../controllers/outcome-categories.controller.js';
import * as servicesController from '../controllers/services.controller.js';
import * as featuredContentController from '../controllers/featured-content.controller.js';
import * as amenitiesController from '../controllers/amenities.controller.js';
import { requireAuth, requireRole } from '../middleware/rbac.middleware.js';
import { blockSuperAdminFromUserEndpoints } from '../middleware/super-admin.middleware.js';
import { Role } from '@prisma/client';

const router = Router();

// Test route
router.get("/test", (req, res) => {
  res.json({ message: "Admin routes are working!", timestamp: new Date() });
});

// Admin only routes - CRITICAL: Only Hosts allowed, Super Admins blocked
router.use(requireAuth);
router.use(blockSuperAdminFromUserEndpoints);
router.use(requireRole([Role.HOST]));

router.get("/clients", adminController.getClients);
router.post("/clients", adminController.createClient);
router.post("/verify-access", adminController.verifyAdminAccess);
router.get("/stats", adminController.getDashboardStats);
router.post("/reset-demo", adminController.resetDemoData);

// Content Management
router.get("/outcome-categories", outcomeCategoriesController.getOutcomeCategories);
router.post("/outcome-categories", outcomeCategoriesController.createOutcomeCategory);
router.put("/outcome-categories/:id", outcomeCategoriesController.updateOutcomeCategory);
router.delete("/outcome-categories/:id", outcomeCategoriesController.deleteOutcomeCategory);

router.get("/services", servicesController.getServices);
router.post("/services", servicesController.createService);
router.put("/services/:id", servicesController.updateService);
router.delete("/services/:id", servicesController.deleteService);

router.get("/featured-content", featuredContentController.getFeaturedContent);
router.post("/featured-content", featuredContentController.createFeaturedContent);
router.put("/featured-content/:id", featuredContentController.updateFeaturedContent);
router.delete("/featured-content/:id", featuredContentController.deleteFeaturedContent);

router.get("/amenities", amenitiesController.getAmenities);
router.post("/amenities", amenitiesController.createAmenity);
router.put("/amenities/:id", amenitiesController.updateAmenity);
router.delete("/amenities/:id", amenitiesController.deleteAmenity);

export default router;
