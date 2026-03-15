/**
 * Listing Creation Wizard Service
 * Multi-step wizard for creating property listings
 */

import { PrismaClient, Role } from '@prisma/client';
import logger from '../utils/logger.js';
import { slugify } from '../utils/slug.js';
import smartPricingService from './smart-pricing.service.js';

const prisma = new PrismaClient();

import { ZodSchema, z } from 'zod';

// Validation schemas for each wizard step
const Step1BasicInfoSchema = z.object({
  title: z.string().min(1).max(100),
  description: z.string().min(10).max(5000),
  propertyType: z.enum(['APARTMENT', 'HOUSE', 'VILLA', 'STUDIO', 'ROOM', 'GUEST_HOUSE', 'HOTEL', 'RESORT', 'EXPERIENCE']),
  bedrooms: z.number().min(0).max(20),
  bathrooms: z.number().min(1).max(20),
  maxGuests: z.number().min(1).max(50),
  squareFeet: z.number().min(100).max(10000),
  yearBuilt: z.number().min(1900).max(new Date().getFullYear())
});

const Step2LocationSchema = z.object({
  address: z.string().min(5).max(200),
  city: z.string().min(2).max(50),
  state: z.string().min(2).max(50),
  country: z.string().min(2).max(50),
  postalCode: z.string().optional(),
  coordinates: z.object({
    lat: z.number().min(-90).max(90).optional(),
    lng: z.number().min(-180).max(180).optional()
  }).optional()
});

const Step3PricingSchema = z.object({
  basePrice: z.number().min(0),
  currency: z.enum(['USD', 'EUR', 'GBP', 'JPY', 'CNY', 'INR', 'KES']),
  pricePerExtraGuest: z.number().min(0),
  weekendSurcharge: z.number().min(0),
  cleaningFee: z.number().min(0),
  securityDeposit: z.number().min(0),
  instantBookEnabled: z.boolean().default(false),
  smartPricingEnabled: z.boolean().default(true)
});

const Step4AmenitiesSchema = z.object({
  essential: z.array(z.string()),
  safety: z.array(z.string()),
  convenience: z.array(z.string()),
  unique: z.array(z.string()),
  accessibility: z.array(z.string()),
  petFriendly: z.boolean().optional(),
  smokingAllowed: z.boolean().default(true),
  partiesAllowed: z.boolean().default(false)
});

const Step5RulesSchema = z.object({
  checkInTime: z.string().regex(/^([0-2]?[0-9]:[0-5][0-9])$/),
  checkOutTime: z.string().regex(/^([0-2]?[0-9]:[0-5][0-9])$/),
  minStay: z.number().min(1),
  maxStay: z.number().min(1),
  cancellationPolicy: z.enum(['flexible', 'moderate', 'strict', 'super_strict']),
  houseRules: z.array(z.string()),
  localLaws: z.array(z.string()),
  specialInstructions: z.string().optional()
});

const Step6PhotosSchema = z.object({
  primaryImage: z.string().url(),
  images: z.array(z.string().url()).min(5).max(50),
  imageDescriptions: z.record(z.string()).default({})
});

const Step7CalendarSchema = z.object({
  availableDates: z.array(z.string().regex(/^\d{4}-\d{2}-\d{2}$/)).min(1),
  blockedDates: z.array(z.string().regex(/^\d{4}-\d{2}-\d{2}$/)).optional(),
  seasonalPricing: z.array(z.object({
    startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    endDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    priceMultiplier: z.number().min(0.5).max(5.0),
    minimumStay: z.number().min(1)
  })).optional()
});

const Step8ReviewSchema = z.object({
  instantBookEnabled: z.boolean().default(false),
  responseTime: z.enum(['within_1_hour', 'within_2_hours', 'within_12_hours', 'within_24_hours', 'more_than_24_hours']),
  languages: z.array(z.string()).optional(),
  lastMinutePriceAdjustment: z.number().optional(),
  hostVerificationStatus: z.enum(['verified', 'pending', 'rejected', 'suspended'])
});

// Wizard state management interface
interface WizardState {
  currentStep: number;
  completedSteps: number[];
  formData: Record<string, any>;
  isCompleted: boolean;
  propertyId?: number;
  errors: Record<string, string>;
  validationErrors: Record<string, string>;
}

// In-memory wizard state storage (in production, this would be in Redis)
const wizardSessions = new Map<string, WizardState>();

export class ListingWizardService {
  /**
   * Initialize a new wizard session
   */
  async initializeWizard(userId: number): Promise<string> {
    const sessionId = `wizard_${userId}_${Date.now()}`;
    
    const initialState: WizardState = {
      currentStep: 1,
      completedSteps: [],
      formData: {},
      isCompleted: false,
      errors: {},
      validationErrors: {}
    };

    wizardSessions.set(sessionId, initialState);
    
    logger.info('Wizard session initialized', { userId, sessionId });
    return sessionId;
  }

  /**
   * Get wizard session state
   */
  async getWizardState(sessionId: string): Promise<WizardState | null> {
    return wizardSessions.get(sessionId) || null;
  }

  /**
   * Update wizard step data
   */
  async updateStepData(
    sessionId: string, 
    step: number, 
    data: Record<string, any>
  ): Promise<void> {
    const state = wizardSessions.get(sessionId);
    if (!state) {
      throw new Error('Wizard session not found');
    }

    state.currentStep = step;
    state.formData[step] = { ...state.formData[step], ...data };
    
    // Clear previous step errors when moving forward
    if (step > state.currentStep) {
      delete state.errors[`step${step}`];
      delete state.validationErrors[`step${step}`];
    }

    wizardSessions.set(sessionId, state);
  }

  /**
   * Validate current step data
   */
  async validateStep(sessionId: string, step: number): Promise<boolean> {
    const state = wizardSessions.get(sessionId);
    if (!state) {
      throw new Error('Wizard session not found');
    }

    const formData = state.formData[step];
    let isValid = true;
    let validationErrors: Record<string, string> = {};

    switch (step) {
      case 1:
        const basicInfoValidation = Step1BasicInfoSchema.safeParse(formData);
        if (!basicInfoValidation.success) {
          isValid = false;
          validationErrors = basicInfoValidation.error.issues.reduce((acc, issue: any) => {
            acc[String(issue.path[0])] = issue.message;
            return acc;
          }, {} as Record<string, string>);
        }
        break;
      case 2:
        const locationValidation = Step2LocationSchema.safeParse(formData);
        if (!locationValidation.success) {
          isValid = false;
          validationErrors = locationValidation.error.issues.reduce((acc, issue: any) => {
            acc[String(issue.path[0])] = issue.message;
            return acc;
          }, {} as Record<string, string>);
        }
        break;
      case 3:
        const pricingValidation = Step3PricingSchema.safeParse(formData);
        if (!pricingValidation.success) {
          isValid = false;
          validationErrors = pricingValidation.error.issues.reduce((acc, issue: any) => {
            acc[String(issue.path[0])] = issue.message;
            return acc;
          }, {} as Record<string, string>);
        }
        break;
      case 4:
        const amenitiesValidation = Step4AmenitiesSchema.safeParse(formData);
        if (!amenitiesValidation.success) {
          isValid = false;
          validationErrors = amenitiesValidation.error.issues.reduce((acc, issue: any) => {
            acc[String(issue.path[0])] = issue.message;
            return acc;
          }, {} as Record<string, string>);
        }
        break;
      case 5:
        const rulesValidation = Step5RulesSchema.safeParse(formData);
        if (!rulesValidation.success) {
          isValid = false;
          validationErrors = rulesValidation.error.issues.reduce((acc, issue: any) => {
            acc[String(issue.path[0])] = issue.message;
            return acc;
          }, {} as Record<string, string>);
        }
        break;
      case 6:
        const photosValidation = Step6PhotosSchema.safeParse(formData);
        if (!photosValidation.success) {
          isValid = false;
          validationErrors = photosValidation.error.issues.reduce((acc, issue: any) => {
            acc[String(issue.path[0])] = issue.message;
            return acc;
          }, {} as Record<string, string>);
        }
        break;
      case 7:
        const calendarValidation = Step7CalendarSchema.safeParse(formData);
        if (!calendarValidation.success) {
          isValid = false;
          validationErrors = calendarValidation.error.issues.reduce((acc, issue: any) => {
            acc[String(issue.path[0])] = issue.message;
            return acc;
          }, {} as Record<string, string>);
        }
        break;
      case 8:
        const reviewValidation = Step8ReviewSchema.safeParse(formData);
        if (!reviewValidation.success) {
          isValid = false;
          validationErrors = reviewValidation.error.issues.reduce((acc, issue: any) => {
            acc[String(issue.path[0])] = issue.message;
            return acc;
          }, {} as Record<string, string>);
        }
        break;
      default:
        isValid = true;
    }

    if (!isValid) {
      state.errors[`step${step}`] = 'Validation failed';
      state.validationErrors = { ...state.validationErrors, ...validationErrors };
    }

    wizardSessions.set(sessionId, state);
    return isValid;
  }

  /**
   * Move to next step
   */
  async nextStep(sessionId: string): Promise<void> {
    const state = wizardSessions.get(sessionId);
    if (!state) {
      throw new Error('Wizard session not found');
    }

    // Validate current step before moving forward
    const isValid = await this.validateStep(sessionId, state.currentStep);
    if (!isValid) {
      throw new Error(`Cannot proceed to next step: Validation failed for step ${state.currentStep}`);
    }

    // Mark current step as completed
    if (!state.completedSteps.includes(state.currentStep)) {
      state.completedSteps.push(state.currentStep);
    }

    // Move to next step if not completed
    if (state.currentStep < 8) {
      state.currentStep++;
    } else {
      state.isCompleted = true;
    }

    wizardSessions.set(sessionId, state);
  }

  /**
   * Move to previous step
   */
  async previousStep(sessionId: string): Promise<void> {
    const state = wizardSessions.get(sessionId);
    if (!state) {
      throw new Error('Wizard session not found');
    }

    if (state.currentStep > 1) {
      state.currentStep--;
      // Remove current step from completed steps
      const index = state.completedSteps.indexOf(state.currentStep);
      if (index > -1) {
        state.completedSteps.splice(index, 1);
      }
    }

    wizardSessions.set(sessionId, state);
  }

  /**
   * Go to specific step
   */
  async goToStep(sessionId: string, step: number): Promise<void> {
    const state = wizardSessions.get(sessionId);
    if (!state) {
      throw new Error('Wizard session not found');
    }

    // Validate current step before jumping
    if (step > 1) {
      const isValid = await this.validateStep(sessionId, step - 1);
      if (!isValid) {
        throw new Error(`Cannot jump to step ${step}: Validation failed`);
      }
    }

    state.currentStep = step;
    wizardSessions.set(sessionId, state);
  }

  /**
   * Save step data
   */
  async saveStepData(sessionId: string): Promise<void> {
    const state = wizardSessions.get(sessionId);
    if (!state) {
      throw new Error('Wizard session not found');
    }

    // Save current step data to database
    const stepData = state.formData[state.currentStep];
    
    // In production, this would save to database or Redis
    logger.info('Saving step data', { 
      sessionId, 
      step: state.currentStep,
      dataKeys: Object.keys(stepData)
    });
  }

  /**
   * Get completed steps
   */
  getCompletedSteps(sessionId: string): number[] {
    const state = wizardSessions.get(sessionId);
    return state ? state.completedSteps : [];
  }

  /**
   * Get current step
   */
  getCurrentStep(sessionId: string): number {
    const state = wizardSessions.get(sessionId);
    return state ? state.currentStep : 1;
  }

  /**
   * Get all form data
   */
  getAllFormData(sessionId: string): Record<string, any> {
    const state = wizardSessions.get(sessionId);
    return state ? state.formData : {};
  }

  /**
   * Clear wizard session
   */
  async clearWizard(sessionId: string): Promise<void> {
    wizardSessions.delete(sessionId);
    logger.info('Wizard session cleared', { sessionId });
  }

  /**
   * Complete wizard and create property
   */
  async completeWizard(sessionId: string): Promise<any> {
    const state = wizardSessions.get(sessionId);
    if (!state || !state.isCompleted) {
      throw new Error('Wizard not completed');
    }

    const formData = state.formData;
    
    // Generate slug from title
    const slug = slugify(formData.title);

    // Generate AI-powered description if not provided
    let description = formData.description;
    if (!description || description.trim() === '') {
      try {
        // Simple AI description generator placeholder
        description = `Experience this beautiful ${formData.propertyType.toLowerCase()} in ${formData.location || 'a prime location'}. This property features ${formData.bedrooms} spacious bedroom${formData.bedrooms > 1 ? 's' : ''} and ${formData.bathrooms} modern bathroom${formData.bathrooms > 1 ? 's' : ''}. Perfect for your next getaway.`;
      } catch (error) {
        logger.warn('Failed to generate AI description', { error: (error as any).message });
        description = `Beautiful ${formData.propertyType.toLowerCase()} in ${formData.location || 'location'} with ${formData.bedrooms} bedrooms and ${formData.bathrooms} bathrooms.`;
      }
    }

    // Calculate suggested pricing
    let suggestedPrice = formData.basePrice;
    if (formData.smartPricingEnabled) {
      try {
        // Use smart pricing service
        const checkIn = new Date();
        const checkOut = new Date();
        checkOut.setDate(checkOut.getDate() + 30);
        
        // For now, use a simple calculation since we don't have a room ID yet
        const basePrice = formData.basePrice;
        const adjustment = 1.1; // 10% premium for smart pricing
        suggestedPrice = Math.round(basePrice * adjustment);
      } catch (error) {
        logger.warn('Failed to calculate pricing suggestion', { error: (error as any).message });
      }
    }

    // Create room in database
    const room = await prisma.room.create({
      data: {
        name: formData.title,
        description,
        price_per_night: suggestedPrice || formData.basePrice,
        currency: formData.currency,
        address: formData.address,
        location: `${formData.city}, ${formData.state}, ${formData.country}`,
        latitude: formData.coordinates?.lat,
        longitude: formData.coordinates?.lng,
        bedrooms: formData.bedrooms,
        baths: formData.bathrooms,
        capacity: formData.maxGuests,
        owner_id: 1, // This would come from authenticated user
        is_published: false,
        house_rules: formData.houseRules || [],
        created_at: new Date()
      }
    });

    // Upload images if provided
    if (formData.images && formData.images.length > 0) {
      // Simple image handling - just use the provided URLs
      const uploadedImages = formData.images;
      await prisma.roomImage.createMany({
        data: uploadedImages.map((url: string, index: number) => ({
          room_id: room.id,
          image_url: url,
          is_primary: index === 0,
          created_at: new Date()
        }))
      });

      // Update room with primary image (remove as field doesn't exist)
      // await prisma.room.update({
      //   where: { id: room.id },
      //   data: {
      //     primary_image_url: uploadedImages[0]
      //   }
      // });
    }

    // Create calendar availability (simplified - just store in room metadata for now)
    if (formData.availableDates && formData.availableDates.length > 0) {
      // Store availability data in room metadata or create a separate system
      logger.info('Availability data would be stored here', { 
        datesCount: formData.availableDates.length 
      });
    }

    // Set up pricing tiers (simplified for now)
    if (formData.seasonalPricing && formData.seasonalPricing.length > 0) {
      // Store seasonal pricing data in room metadata
      logger.info('Seasonal pricing data would be stored here', { 
        pricingCount: (formData.seasonalPricing as any).length 
      });
    }

    // House rules are already stored in the room.house_rules field
    // Local laws and special instructions would be stored in a separate system
    if (formData.localLaws || formData.specialInstructions) {
      logger.info('Additional rules and instructions would be stored here');
    }

    // Update room status to published
    await prisma.room.update({
      where: { id: room.id },
      data: {
        is_published: true,
        published_at: new Date()
      }
    });

    // Clear wizard session
    await this.clearWizard(sessionId);

    logger.info('Room created successfully', { 
      roomId: room.id,
      title: room.name
    });

    return room;
  }

  /**
   * Get wizard progress
   */
  getProgress(sessionId: string) {
    const state = wizardSessions.get(sessionId);
    if (!state) {
      return { currentStep: 1, completedSteps: [], isCompleted: false };
    }

    return {
      currentStep: state.currentStep,
      completedSteps: state.completedSteps,
      totalSteps: 8,
      isCompleted: state.isCompleted,
      progressPercentage: Math.round((state.completedSteps.length / 8) * 100),
      errors: Object.keys(state.errors).length > 0 ? state.errors : {},
      validationErrors: state.validationErrors
    };
  }

  /**
   * Get step validation errors
   */
  getValidationErrors(sessionId: string, step?: number): Record<string, string> {
    const state = wizardSessions.get(sessionId);
    if (!state) {
      return {};
    }

    if (step) {
      return (state.validationErrors[`step${step}`] as unknown as Record<string, string>) || {};
    }

    return state.validationErrors;
  }

  /**
   * Check if step is completed
   */
  isStepCompleted(sessionId: string, step: number): boolean {
    const state = wizardSessions.get(sessionId);
    return state ? state.completedSteps.includes(step) : false;
  }

  /**
   * Save wizard state to persistent storage
   */
  async saveWizardState(sessionId: string): Promise<void> {
    const state = wizardSessions.get(sessionId);
    if (!state) {
      throw new Error('Wizard session not found');
    }

    // In production, this would save to database or Redis
    logger.info('Saving wizard state', { sessionId });
  }

  /**
   * Load wizard state from persistent storage
   */
  async loadWizardState(sessionId: string): Promise<WizardState | null> {
    // In production, this would load from database or Redis
    return wizardSessions.get(sessionId) || null;
  }

  /**
   * Get available amenities for selection
   */
  async getAvailableAmenities(): Promise<Array<{id: string, name: string, category: string}>> {
    // This would typically fetch from database
    const amenities = [
      { id: 'wifi', name: 'WiFi', category: 'essential' },
      { id: 'pool', name: 'Pool', category: 'essential' },
      { id: 'kitchen', name: 'Kitchen', category: 'essential' },
      { id: 'parking', name: 'Parking', category: 'convenience' },
      { id: 'ac', name: 'Air Conditioning', category: 'essential' },
      { id: 'heating', name: 'Heating', category: 'convenience' },
      { id: 'tv', name: 'TV', category: 'convenience' },
      { id: 'washer', name: 'Washer', category: 'convenience' },
      { id: 'dryer', name: 'Dryer', category: 'convenience' },
      { id: 'iron', name: 'Iron', category: 'convenience' },
      { id: 'workspace', name: 'Workspace', category: 'unique' },
      { id: 'gym', name: 'Gym', category: 'unique' },
      { id: 'fire_extinguisher', name: 'Fire Extinguisher', category: 'safety' },
      { id: 'carbon_monoxide_detector', name: 'Carbon Monoxide Detector', category: 'safety' },
      { id: 'security_system', name: 'Security System', category: 'safety' },
      { id: 'emergency_exit', name: 'Emergency Exit', category: 'safety' }
    ];

    return amenities;
  }

  /**
   * Get cancellation policy options
   */
  getCancellationPolicies(): Promise<Array<{id: string, name: string, description: string}>> {
    const policies = [
      {
        id: 'flexible',
        name: 'Flexible',
        description: 'Full refund up to 24 hours before check-in'
      },
      {
        id: 'moderate',
        name: 'Moderate',
        description: '50% refund up to 7 days before check-in'
      },
      {
        id: 'strict',
        name: 'strict',
        description: 'No refund unless cancelled 7 days before check-in'
      },
      {
        id: 'super_strict',
        name: 'Super Strict',
        description: 'No refund unless cancelled 14 days before check-in'
      }
    ];

    return Promise.resolve(policies);
  }

  /**
   * Get property types
   */
  async getPropertyTypes(): Promise<Array<{id: string, name: string, description: string}>> {
    const types = [
      { id: 'APARTMENT', name: 'Apartment', description: 'Private apartment in a building' },
      { id: 'HOUSE', name: 'House', description: 'Entire house or villa' },
      { id: 'VILLA', name: 'Villa', description: 'Luxury standalone property' },
      { id: 'STUDIO', name: 'Studio', description: 'Single room apartment' },
      { id: 'ROOM', name: 'Room', description: 'Private room in shared space' },
      { id: 'GUEST_HOUSE', name: 'Guest House', description: 'Private room in host\'s house' },
      { id: 'HOTEL', name: 'Hotel', description: 'Hotel room or suite' },
      { id: 'RESORT', name: 'Resort', description: 'Resort or facility' },
      { id: 'EXPERIENCE', name: 'Experience', description: 'Activity or tour' }
    ];

    return types;
  }
}

const listingWizardService = new ListingWizardService();
export default listingWizardService;
