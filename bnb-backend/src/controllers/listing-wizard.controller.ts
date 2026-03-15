/**
 * Listing Creation Wizard Controller
 * Multi-step wizard for creating property listings
 */

import { Request, Response } from 'express';
import { AuthRequest } from '../middleware/auth.middleware.js';
import { ListingWizardService } from '../services/listing-wizard.service.js';
import logger from '../utils/logger.js';

const wizardService = new ListingWizardService();

// Initialize wizard session
export const initializeWizard = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    const userId = req.user.id;
    const sessionId = await wizardService.initializeWizard(userId);

    res.json({
      success: true,
      data: {
        sessionId,
        currentStep: 1,
        totalSteps: 8,
        message: 'Wizard session initialized successfully'
      }
    });
  } catch (error: any) {
    logger.error('Failed to initialize wizard', {
      error: error.message,
      userId: req.user?.id
    });
    res.status(500).json({ error: 'Failed to initialize wizard' });
  }
};

// Get wizard state
export const getWizardState = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    const { sessionId } = req.params;
    
    if (!sessionId) {
      return res.status(400).json({ error: 'Session ID is required' });
    }

    const state = await wizardService.getWizardState(sessionId);
    
    if (!state) {
      return res.status(404).json({ error: 'Wizard session not found' });
    }

    res.json({
      success: true,
      data: {
        sessionId,
        currentStep: state.currentStep,
        completedSteps: state.completedSteps,
        isCompleted: state.isCompleted,
        errors: state.errors,
        validationErrors: state.validationErrors,
        progressPercentage: Math.round((state.completedSteps.length / 8) * 100)
      }
    });
  } catch (error: any) {
    logger.error('Failed to get wizard state', {
      error: error.message,
      sessionId: req.params.sessionId
    });
    res.status(500).json({ error: 'Failed to get wizard state' });
  }
};

// Update step data
export const updateStepData = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    const { sessionId } = req.params;
    const { step } = req.body;
    const data = req.body.data || req.body;

    if (!sessionId) {
      return res.status(400).json({ error: 'Session ID is required' });
    }

    if (!step || step < 1 || step > 8) {
      return res.status(400).json({ error: 'Valid step number is required (1-8)' });
    }

    await wizardService.updateStepData(sessionId, step, data);

    res.json({
      success: true,
      message: 'Step data updated successfully'
    });
  } catch (error: any) {
    logger.error('Failed to update step data', {
      error: error.message,
      sessionId: req.params.sessionId,
      step: req.body.step
    });
    res.status(500).json({ error: 'Failed to update step data' });
  }
};

// Validate step
export const validateStep = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    const { sessionId } = req.params;
    const { step } = req.body;

    if (!sessionId) {
      return res.status(400).json({ error: 'Session ID is required' });
    }

    if (!step || step < 1 || step > 8) {
      return res.status(400).json({ error: 'Valid step number is required (1-8)' });
    }

    const isValid = await wizardService.validateStep(sessionId, step);
    const validationErrors = wizardService.getValidationErrors(sessionId, step);

    res.json({
      success: true,
      data: {
        isValid,
        validationErrors,
        message: isValid ? 'Step validated successfully' : 'Step validation failed'
      }
    });
  } catch (error: any) {
    logger.error('Failed to validate step', {
      error: error.message,
      sessionId: req.params.sessionId,
      step: req.body.step
    });
    res.status(500).json({ error: 'Failed to validate step' });
  }
};

// Move to next step
export const nextStep = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    const { sessionId } = req.params;

    if (!sessionId) {
      return res.status(400).json({ error: 'Session ID is required' });
    }

    await wizardService.nextStep(sessionId);
    const currentStep = wizardService.getCurrentStep(sessionId);
    const completedSteps = wizardService.getCompletedSteps(sessionId);

    res.json({
      success: true,
      data: {
        currentStep,
        completedSteps,
        progressPercentage: Math.round((completedSteps.length / 8) * 100),
        message: 'Moved to next step successfully'
      }
    });
  } catch (error: any) {
    logger.error('Failed to move to next step', {
      error: error.message,
      sessionId: req.params.sessionId
    });
    res.status(400).json({ error: error.message });
  }
};

// Move to previous step
export const previousStep = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    const { sessionId } = req.params;

    if (!sessionId) {
      return res.status(400).json({ error: 'Session ID is required' });
    }

    await wizardService.previousStep(sessionId);
    const currentStep = wizardService.getCurrentStep(sessionId);
    const completedSteps = wizardService.getCompletedSteps(sessionId);

    res.json({
      success: true,
      data: {
        currentStep,
        completedSteps,
        progressPercentage: Math.round((completedSteps.length / 8) * 100),
        message: 'Moved to previous step successfully'
      }
    });
  } catch (error: any) {
    logger.error('Failed to move to previous step', {
      error: error.message,
      sessionId: req.params.sessionId
    });
    res.status(500).json({ error: 'Failed to move to previous step' });
  }
};

// Go to specific step
export const goToStep = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    const { sessionId } = req.params;
    const { step } = req.body;

    if (!sessionId) {
      return res.status(400).json({ error: 'Session ID is required' });
    }

    if (!step || step < 1 || step > 8) {
      return res.status(400).json({ error: 'Valid step number is required (1-8)' });
    }

    await wizardService.goToStep(sessionId, step);
    const currentStep = wizardService.getCurrentStep(sessionId);
    const completedSteps = wizardService.getCompletedSteps(sessionId);

    res.json({
      success: true,
      data: {
        currentStep,
        completedSteps,
        progressPercentage: Math.round((completedSteps.length / 8) * 100),
        message: `Moved to step ${step} successfully`
      }
    });
  } catch (error: any) {
    logger.error('Failed to go to step', {
      error: error.message,
      sessionId: req.params.sessionId,
      step: req.body.step
    });
    res.status(400).json({ error: error.message });
  }
};

// Save step data
export const saveStepData = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    const { sessionId } = req.params;

    if (!sessionId) {
      return res.status(400).json({ error: 'Session ID is required' });
    }

    await wizardService.saveStepData(sessionId);

    res.json({
      success: true,
      message: 'Step data saved successfully'
    });
  } catch (error: any) {
    logger.error('Failed to save step data', {
      error: error.message,
      sessionId: req.params.sessionId
    });
    res.status(500).json({ error: 'Failed to save step data' });
  }
};

// Get wizard progress
export const getProgress = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    const { sessionId } = req.params;

    if (!sessionId) {
      return res.status(400).json({ error: 'Session ID is required' });
    }

    const progress = wizardService.getProgress(sessionId);

    res.json({
      success: true,
      data: progress
    });
  } catch (error: any) {
    logger.error('Failed to get progress', {
      error: error.message,
      sessionId: req.params.sessionId
    });
    res.status(500).json({ error: 'Failed to get progress' });
  }
};

// Get validation errors
export const getValidationErrors = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    const { sessionId } = req.params;
    const { step } = req.query;

    if (!sessionId) {
      return res.status(400).json({ error: 'Session ID is required' });
    }

    const stepNumber = step ? parseInt(step as string) : undefined;
    const validationErrors = wizardService.getValidationErrors(sessionId, stepNumber);

    res.json({
      success: true,
      data: {
        validationErrors,
        hasErrors: Object.keys(validationErrors).length > 0
      }
    });
  } catch (error: any) {
    logger.error('Failed to get validation errors', {
      error: error.message,
      sessionId: req.params.sessionId,
      step: req.query.step
    });
    res.status(500).json({ error: 'Failed to get validation errors' });
  }
};

// Complete wizard and create property
export const completeWizard = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    const { sessionId } = req.params;

    if (!sessionId) {
      return res.status(400).json({ error: 'Session ID is required' });
    }

    const property = await wizardService.completeWizard(sessionId);

    res.status(201).json({
      success: true,
      data: {
        property,
        message: 'Property created successfully'
      }
    });
  } catch (error: any) {
    logger.error('Failed to complete wizard', {
      error: error.message,
      sessionId: req.params.sessionId
    });
    res.status(500).json({ error: 'Failed to complete wizard' });
  }
};

// Clear wizard session
export const clearWizard = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    const { sessionId } = req.params;

    if (!sessionId) {
      return res.status(400).json({ error: 'Session ID is required' });
    }

    await wizardService.clearWizard(sessionId);

    res.json({
      success: true,
      message: 'Wizard session cleared successfully'
    });
  } catch (error: any) {
    logger.error('Failed to clear wizard', {
      error: error.message,
      sessionId: req.params.sessionId
    });
    res.status(500).json({ error: 'Failed to clear wizard' });
  }
};

// Get available amenities
export const getAvailableAmenities = async (req: Request, res: Response) => {
  try {
    const amenities = await wizardService.getAvailableAmenities();

    res.json({
      success: true,
      data: {
        amenities
      }
    });
  } catch (error: any) {
    logger.error('Failed to get available amenities', {
      error: error.message
    });
    res.status(500).json({ error: 'Failed to get available amenities' });
  }
};

// Get cancellation policies
export const getCancellationPolicies = async (req: Request, res: Response) => {
  try {
    const policies = await wizardService.getCancellationPolicies();

    res.json({
      success: true,
      data: {
        policies
      }
    });
  } catch (error: any) {
    logger.error('Failed to get cancellation policies', {
      error: error.message
    });
    res.status(500).json({ error: 'Failed to get cancellation policies' });
  }
};

// Get property types
export const getPropertyTypes = async (req: Request, res: Response) => {
  try {
    const types = await wizardService.getPropertyTypes();

    res.json({
      success: true,
      data: {
        types
      }
    });
  } catch (error: any) {
    logger.error('Failed to get property types', {
      error: error.message
    });
    res.status(500).json({ error: 'Failed to get property types' });
  }
};

// Upload images for property
export const uploadImages = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    const { sessionId } = req.params;

    if (!sessionId) {
      return res.status(400).json({ error: 'Session ID is required' });
    }

    if (!req.files || !Array.isArray(req.files) || req.files.length === 0) {
      return res.status(400).json({ error: 'At least one image is required' });
    }

    // In a real implementation, this would upload files to storage service
    const uploadedImages = req.files.map((file, index) => ({
      url: `https://example.com/uploads/${file.filename}`,
      filename: file.filename,
      size: file.size,
      isPrimary: index === 0
    }));

    res.json({
      success: true,
      data: {
        images: uploadedImages,
        message: 'Images uploaded successfully'
      }
    });
  } catch (error: any) {
    logger.error('Failed to upload images', {
      error: error.message,
      sessionId: req.params.sessionId
    });
    res.status(500).json({ error: 'Failed to upload images' });
  }
};

// Get wizard summary
export const getWizardSummary = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    const { sessionId } = req.params;

    if (!sessionId) {
      return res.status(400).json({ error: 'Session ID is required' });
    }

    const allFormData = wizardService.getAllFormData(sessionId);
    const progress = wizardService.getProgress(sessionId);

    // Create a summary of all entered data
    const summary = {
      basicInfo: allFormData[1] || {},
      location: allFormData[2] || {},
      pricing: allFormData[3] || {},
      amenities: allFormData[4] || {},
      rules: allFormData[5] || {},
      photos: allFormData[6] || {},
      calendar: allFormData[7] || {},
      review: allFormData[8] || {},
      progress
    };

    res.json({
      success: true,
      data: {
        summary,
        isComplete: progress.isCompleted,
        canComplete: progress.completedSteps.length >= 7
      }
    });
  } catch (error: any) {
    logger.error('Failed to get wizard summary', {
      error: error.message,
      sessionId: req.params.sessionId
    });
    res.status(500).json({ error: 'Failed to get wizard summary' });
  }
};

// Save wizard state to persistent storage
export const saveWizardState = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    const { sessionId } = req.params;

    if (!sessionId) {
      return res.status(400).json({ error: 'Session ID is required' });
    }

    await wizardService.saveWizardState(sessionId);

    res.json({
      success: true,
      message: 'Wizard state saved successfully'
    });
  } catch (error: any) {
    logger.error('Failed to save wizard state', {
      error: error.message,
      sessionId: req.params.sessionId
    });
    res.status(500).json({ error: 'Failed to save wizard state' });
  }
};

// Load wizard state from persistent storage
export const loadWizardState = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    const { sessionId } = req.params;

    if (!sessionId) {
      return res.status(400).json({ error: 'Session ID is required' });
    }

    const state = await wizardService.loadWizardState(sessionId);

    if (!state) {
      return res.status(404).json({ error: 'Wizard session not found' });
    }

    res.json({
      success: true,
      data: {
        state,
        message: 'Wizard state loaded successfully'
      }
    });
  } catch (error: any) {
    logger.error('Failed to load wizard state', {
      error: error.message,
      sessionId: req.params.sessionId
    });
    res.status(500).json({ error: 'Failed to load wizard state' });
  }
};

// Get step completion status
export const getStepCompletionStatus = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    const { sessionId } = req.params;

    if (!sessionId) {
      return res.status(400).json({ error: 'Session ID is required' });
    }

    const completedSteps = wizardService.getCompletedSteps(sessionId);
    const currentStep = wizardService.getCurrentStep(sessionId);

    const stepStatus = Array.from({ length: 8 }, (_, index) => ({
      step: index + 1,
      isCompleted: completedSteps.includes(index + 1),
      isCurrent: currentStep === index + 1,
      isAccessible: index + 1 <= currentStep
    }));

    res.json({
      success: true,
      data: {
        stepStatus,
        currentStep,
        completedSteps,
        totalSteps: 8
      }
    });
  } catch (error: any) {
    logger.error('Failed to get step completion status', {
      error: error.message,
      sessionId: req.params.sessionId
    });
    res.status(500).json({ error: 'Failed to get step completion status' });
  }
};
