import { PrismaClient, User } from '@prisma/client';
import logger from '../utils/logger.js';

const prisma = new PrismaClient();

export interface ProviderOnboardingData {
  userId: number;
  businessName?: string;
  businessPhone?: string;
  providerBio?: string;
  serviceCategories: string[];
  providerLicense?: string;
  providerInsurance?: string;
  serviceArea?: string;
}

export interface ServiceCreationData {
  providerId: number;
  categoryId: number;
  title: string;
  description: string;
  whatToInclude: string[];
  whatToExclude: string[];
  durationMinutes?: number;
  pricingType: 'flat_rate' | 'hourly' | 'per_person' | 'custom';
  basePrice: number;
  currency?: string;
  maxCapacity?: number;
  minAdvanceNotice?: number;
  cancellationPolicy?: 'strict' | 'moderate' | 'flexible';
  autoConfirm?: boolean;
  serviceArea?: string;
  isMobileService?: boolean;
  requirements?: string;
  images?: { url: string; isPrimary?: boolean }[];
  availability?: {
    dayOfWeek: number;
    startTime: string;
    endTime: string;
    isAvailable: boolean;
  }[];
  addOns?: {
    name: string;
    description?: string;
    price: number;
    isRequired?: boolean;
  }[];
  pricingTiers?: {
    name: string;
    minQuantity: number;
    maxQuantity?: number;
    pricePerUnit: number;
  }[];
}

export class ProviderService {
  async initiateProviderOnboarding(userId: number, data: Partial<ProviderOnboardingData>) {
    try {
      const user = await prisma.user.findUnique({
        where: { id: userId }
      });

      if (!user) {
        throw new Error('User not found');
      }

      // Update user with provider information
      const updatedUser = await prisma.user.update({
        where: { id: userId },
        data: {
          business_name: data.businessName,
          business_phone: data.businessPhone,
          // provider_bio doesn't exist in schema - removing
          // provider_license doesn't exist in schema - removing
          // provider_insurance doesn't exist in schema - removing
          // service_categories doesn't exist in schema - removing
        }
      });

      // Create notification for admin approval
      await prisma.notification.create({
        data: {
          user_id: 1, // Send to super admin
          type: 'provider_approval_request',
          title: 'New Provider Application',
          message: `New provider application from ${updatedUser.name || updatedUser.email}`,
          redirect_url: `/admin/providers/${userId}`
        }
      });

      logger.info('Provider onboarding initiated', { userId, businessName: data.businessName });
      
      return updatedUser;
    } catch (error) {
      logger.error('Provider onboarding failed', { error, userId });
      throw error;
    }
  }

  async approveProvider(providerId: number, approvedBy: number) {
    try {
      const provider = await prisma.user.update({
        where: { id: providerId },
        data: {
          host_approved: true, // Use host_approved instead of provider_approved
          host_approved_at: new Date(),
          host_approved_by: approvedBy,
          is_verified: true // Use is_verified instead of is_verified_provider
        }
      });

      // Create subscription for provider (free tier)
      await prisma.subscription.create({
        data: {
          user_id: providerId,
          plan_id: 1, // Assuming free plan exists
          status: 'active',
          current_period_start: new Date(),
          current_period_end: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days
          ends_at: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000), // 1 year
          updated_at: new Date() // Add missing required field
        }
      });

      // Notify provider
      await prisma.notification.create({
        data: {
          user_id: providerId,
          type: 'provider_approved',
          title: 'Provider Application Approved',
          message: 'Congratulations! Your provider application has been approved. You can now create services.',
          redirect_url: '/provider/dashboard'
        }
      });

      logger.info('Provider approved', { providerId, approvedBy });
      
      return provider;
    } catch (error) {
      logger.error('Provider approval failed', { error, providerId });
      throw error;
    }
  }

  async rejectProvider(providerId: number, approvedBy: number, reason: string) {
    try {
      const provider = await prisma.user.update({
        where: { id: providerId },
        data: {
          host_approved: false, // Use host_approved instead of provider_approved
          host_approved_at: new Date(),
          host_approved_by: approvedBy
        }
      });

      // Notify provider
      await prisma.notification.create({
        data: {
          user_id: providerId,
          type: 'provider_rejected',
          title: 'Provider Application Rejected',
          message: `Your provider application was not approved. Reason: ${reason}`,
          redirect_url: '/provider/application'
        }
      });

      logger.info('Provider rejected', { providerId, approvedBy, reason });
      
      return provider;
    } catch (error) {
      logger.error('Provider rejection failed', { error, providerId });
      throw error;
    }
  }

  async createService(data: ServiceCreationData) {
    try {
      const service = await (prisma as any).service.create({
        data: {
          provider_id: data.providerId,
          category_id: data.categoryId,
          title: data.title,
          description: data.description,
          what_to_include: data.whatToInclude,
          what_to_exclude: data.whatToExclude,
          duration_minutes: data.durationMinutes,
          pricing_type: data.pricingType,
          base_price: data.basePrice,
          currency: data.currency || 'USD',
          max_capacity: data.maxCapacity,
          min_advance_notice: data.minAdvanceNotice || 60,
          cancellation_policy: data.cancellationPolicy || 'moderate',
          auto_confirm: data.autoConfirm || false,
          service_area: data.serviceArea,
          is_mobile_service: data.isMobileService || false,
          requirements: data.requirements,
          status: 'pending' // Requires admin approval
        }
      });

      // Create images if provided
      if (data.images && data.images.length > 0) {
        await (prisma as any).serviceImage.createMany({
          data: data.images.map((img, index) => ({
            service_id: service.id,
            image_url: img.url,
            is_primary: img.isPrimary || index === 0
          }))
        });
      }

      // Create availability if provided
      if (data.availability && data.availability.length > 0) {
        await (prisma as any).serviceAvailability.createMany({
          data: data.availability.map(avail => ({
            service_id: service.id,
            day_of_week: avail.dayOfWeek,
            start_time: avail.startTime,
            end_time: avail.endTime,
            is_available: avail.isAvailable
          }))
        });
      }

      // Create add-ons if provided
      if (data.addOns && data.addOns.length > 0) {
        await (prisma as any).serviceAddOn.createMany({
          data: data.addOns.map(addOn => ({
            service_id: service.id,
            name: addOn.name,
            description: addOn.description,
            price: addOn.price,
            is_required: addOn.isRequired || false
          }))
        });
      }

      // Create pricing tiers if provided
      if (data.pricingTiers && data.pricingTiers.length > 0) {
        await (prisma as any).servicePricingTier.createMany({
          data: data.pricingTiers.map(tier => ({
            service_id: service.id,
            name: tier.name,
            min_quantity: tier.minQuantity,
            max_quantity: tier.maxQuantity,
            price_per_unit: tier.pricePerUnit
          }))
        });
      }

      // Notify admin for approval
      await prisma.notification.create({
        data: {
          user_id: 1, // Send to super admin
          type: 'service_approval_request',
          title: 'New Service Approval Request',
          message: `New service "${data.title}" requires approval`,
          redirect_url: `/admin/services/${service.id}`
        }
      });

      logger.info('Service created', { serviceId: service.id, providerId: data.providerId });
      
      return service;
    } catch (error) {
      logger.error('Service creation failed', { error, data });
      throw error;
    }
  }

  async approveService(serviceId: number, approvedBy: number) {
    try {
      const service = await (prisma as any).service.update({
        where: { id: serviceId },
        data: {
          status: 'approved',
          is_active: true
        },
        include: {
          provider: {
            select: { id: true, name: true, email: true }
          }
        }
      });

      // Notify provider
      await prisma.notification.create({
        data: {
          user_id: service.provider_id,
          type: 'service_approved',
          title: 'Service Approved',
          message: `Your service "${service.title}" has been approved and is now live.`,
          redirect_url: `/provider/services/${serviceId}`
        }
      });

      logger.info('Service approved', { serviceId, approvedBy });
      
      return service;
    } catch (error) {
      logger.error('Service approval failed', { error, serviceId });
      throw error;
    }
  }

  async rejectService(serviceId: number, approvedBy: number, reason: string) {
    try {
      const service = await (prisma as any).service.update({
        where: { id: serviceId },
        data: {
          status: 'rejected',
          is_active: false
        }
      });

      // Notify provider
      await prisma.notification.create({
        data: {
          user_id: service.provider_id,
          type: 'service_rejected',
          title: 'Service Rejected',
          message: `Your service was not approved. Reason: ${reason}`,
          redirect_url: `/provider/services/${serviceId}`
        }
      });

      logger.info('Service rejected', { serviceId, approvedBy, reason });
      
      return service;
    } catch (error) {
      logger.error('Service rejection failed', { error, serviceId });
      throw error;
    }
  }

  async getProviderServices(providerId: number, status?: string) {
    try {
      const where: any = { provider_id: providerId };
      if (status) {
        where.status = status;
      }

      const services = await (prisma as any).service.findMany({
        where,
        include: {
          category: true,
          images: true,
          availability: true,
          add_ons: true,
          pricing_tiers: true,
          reviews: {
            select: { rating: true },
            take: 5
          },
          _count: {
            select: {
              bookings: true,
              reviews: true
            }
          }
        },
        orderBy: { created_at: 'desc' }
      });

      return services;
    } catch (error) {
      logger.error('Get provider services failed', { error, providerId });
      throw error;
    }
  }

  async getServiceCategories() {
    try {
      return await (prisma as any).serviceCategory.findMany({
        where: { is_active: true },
        orderBy: { sort_order: 'asc' }
      });
    } catch (error) {
      logger.error('Get service categories failed', { error });
      throw error;
    }
  }

  async getProviderDashboard(providerId: number) {
    try {
      const [services, bookings, revenue, stats] = await Promise.all([
        (prisma as any).service.count({
          where: { provider_id: providerId, is_active: true }
        }),
        (prisma as any).serviceBooking.count({
          where: { 
            service: { provider_id: providerId },
            status: { in: ['confirmed', 'completed'] }
          }
        }),
        prisma.payment.aggregate({
          where: {
            // service_booking_id doesn't exist - use booking_id instead
            booking_id: { not: null }
          },
          _sum: { amount: true }
        }),
        (prisma as any).service.aggregate({
          where: { provider_id: providerId },
          _avg: { avg_rating: true },
          _sum: { review_count: true, booking_count: true }
        })
      ]);

      const recentBookings = await (prisma as any).serviceBooking.findMany({
        where: {
          service: { provider_id: providerId }
        },
        include: {
          user: {
            select: { id: true, name: true, profile_picture_url: true }
          },
          service: {
            select: { id: true, title: true }
          }
        },
        orderBy: { created_at: 'desc' },
        take: 5
      });

      return {
        totalServices: services,
        totalBookings: bookings,
        totalRevenue: revenue._sum?.amount || 0,
        averageRating: stats._avg.avg_rating || 0,
        totalReviews: stats._sum.review_count || 0,
        totalBookingsAllTime: stats._sum.booking_count || 0,
        recentBookings
      };
    } catch (error) {
      logger.error('Get provider dashboard failed', { error, providerId });
      throw error;
    }
  }
}
