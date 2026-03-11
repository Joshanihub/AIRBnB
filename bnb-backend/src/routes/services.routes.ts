import { Router } from 'express';
import * as servicesController from '../controllers/services.controller.js';

const router = Router();

// Get all services
router.get('/', servicesController.getServices);

// Get service by ID
router.get('/:id', servicesController.getServiceById);

// Create a new service
router.post('/', servicesController.createService);

// Update a service
router.put('/:id', servicesController.updateService);

// Delete a service
router.delete('/:id', servicesController.deleteService);

export default router;
