import { Router } from 'express';
import * as adminController from '../controllers/admin.controller';
import * as outcomeCategoriesController from '../controllers/outcome-categories.controller';
import * as servicesController from '../controllers/services.controller';
import * as featuredContentController from '../controllers/featured-content.controller';
import * as amenitiesController from '../controllers/amenities.controller';
import { requireAuth, requireRole } from '../middleware/rbac.middleware';
import { Role } from '@prisma/client';

const router = Router();

// Test route
router.get("/test", (req, res) => {
  res.json({ message: "Admin routes are working!", timestamp: new Date() });
});

// Admin only routes
router.use(requireAuth);
router.use(requireRole([Role.super_admin, Role.host]));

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
