/**
 * Property Service
 * Handles property management with subscription enforcement and search
 */

import { PrismaClient, PropertyStatus, SubscriptionPlan, Prisma } from '@prisma/client';
import { CreatePropertyInput, UpdatePropertyInput, PropertySearchInput } from '../validation/schemas';
import { slugify } from '../utils/slug';
import { NotificationService } from './notification.service';
import { AuditService } from './audit.service';

const prisma = new PrismaClient();

export class PropertyService {
  private notificationService = new NotificationService();
  private auditService = new AuditService();

  /**
   * Get subscription limits for a host
   */
  private async getSubscriptionLimits(hostId: string) {
    const host = await prisma.host.findUnique({
      where: { id: hostId },
      include: {
        subscription: true
      }
    });

    if (!host) {
      throw new Error('Host not found');
    }

    const limits = {
      [SubscriptionPlan.FREE]: { maxProperties: 1, featured: false },
      [SubscriptionPlan.STARTER]: { maxProperties: 5, featured: false },
      [SubscriptionPlan.PROFESSIONAL]: { maxProperties: 20, featured: true },
      [SubscriptionPlan.ENTERPRISE]: { maxProperties: 100, featured: true }
    };

    return {
      host,
      limits: limits[host.subscriptionPlan]
    };
  }

  /**
   * Create a new property
   */
  async createProperty(userId: string, input: CreatePropertyInput) {
    // Get host profile
    const host = await prisma.host.findUnique({
      where: { userId },
      include: {
        properties: {
          where: {
            status: {
              notIn: [PropertyStatus.ARCHIVED]
            }
          }
        }
      }
    });

    if (!host) {
      throw new Error('Host profile not found. Please complete host registration.');
    }

    // Check if host is verified
    if (host.verificationStatus !== 'VERIFIED') {
      throw new Error('Host must be verified before creating properties');
    }

    // Check if host is suspended
    if (host.isSuspended) {
      throw new Error('Host account is suspended');
    }

    // Check subscription limits
    const { limits } = await this.getSubscriptionLimits(host.id);

    if (host.properties.length >= limits.maxProperties) {
      throw new Error(
        `Property limit reached for ${host.subscriptionPlan} plan. ` +
        `Current: ${host.properties.length}, Maximum: ${limits.maxProperties}. ` +
        `Please upgrade your subscription to add more properties.`
      );
    }

    // Generate unique slug
    const baseSlug = slugify(input.title, { lower: true, strict: true });
    let slug = baseSlug;
    let counter = 1;

    while (await prisma.property.findUnique({ where: { slug } })) {
      slug = `${baseSlug}-${counter}`;
      counter++;
    }

    // Create property
    const property = await prisma.$transaction(async (tx) => {
      const newProperty = await tx.property.create({
        data: {
          hostId: host.id,
          title: input.title,
          description: input.description,
          propertyType: input.propertyType,
          country: input.country,
          city: input.city,
          address: input.address,
          postalCode: input.postalCode,
          latitude: input.latitude,
          longitude: input.longitude,
          bedrooms: input.bedrooms,
          bathrooms: input.bathrooms,
          maxGuests: input.maxGuests,
          pricePerNight: input.pricePerNight,
          weekendPrice: input.weekendPrice,
          cleaningFee: input.cleaningFee,
          serviceFee: input.serviceFee,
          securityDeposit: input.securityDeposit,
          currency: input.currency,
          minimumStay: input.minimumStay,
          maximumStay: input.maximumStay,
          checkInTime: input.checkInTime,
          checkOutTime: input.checkOutTime,
          amenities: input.amenities,
          houseRules: input.houseRules,
          images: input.images,
          coverImageUrl: input.coverImageUrl || input.images[0],
          instantBooking: input.instantBooking,
          slug,
          status: PropertyStatus.PENDING_REVIEW,
          metaTitle: input.title,
          metaDescription: input.description.substring(0, 160)
        },
        include: {
          host: {
            include: {
              user: true
            }
          }
        }
      });

      // Update host property count
      await tx.host.update({
        where: { id: host.id },
        data: {
          totalProperties: {
            increment: 1
          }
        }
      });

      // Log creation
      await this.auditService.log({
        actorId: userId,
        actorRole: 'HOST',
        action: 'CREATE',
        targetType: 'property',
        targetId: newProperty.id,
        metadata: { slug, status: PropertyStatus.PENDING_REVIEW },
        ipAddress: '',
        userAgent: ''
      });

      // Notify host
      await this.notificationService.create({
        userId,
        type: 'PROPERTY_APPROVED',
        title: 'Property Submitted',
        message: `Your property "${input.title}" has been submitted for review.`,
        actionUrl: `/host/properties/${newProperty.id}`
      });

      return newProperty;
    });

    return property;
  }

  /**
   * Update property
   */
  async updateProperty(
    propertyId: string,
    userId: string,
    input: UpdatePropertyInput
  ) {
    const property = await prisma.property.findUnique({
      where: { id: propertyId },
      include: {
        host: {
          include: {
            user: true
          }
        }
      }
    });

    if (!property) {
      throw new Error('Property not found');
    }

    // Authorization check
    if (property.host.userId !== userId) {
      throw new Error('Unauthorized to update this property');
    }

    // If property is published and significant changes are made, set to pending review
    let newStatus = property.status;
    const significantChanges = input.title || input.description || input.pricePerNight;

    if (property.status === PropertyStatus.PUBLISHED && significantChanges) {
      newStatus = PropertyStatus.PENDING_REVIEW;
    }

    // Update slug if title changed
    let slug = property.slug;
    if (input.title && input.title !== property.title) {
      const baseSlug = slugify(input.title, { lower: true, strict: true });
      slug = baseSlug;
      let counter = 1;

      while (await prisma.property.findFirst({ 
        where: { slug, id: { not: propertyId } } 
      })) {
        slug = `${baseSlug}-${counter}`;
        counter++;
      }
    }

    const updated = await prisma.property.update({
      where: { id: propertyId },
      data: {
        ...input,
        slug,
        status: newStatus,
        ...(input.coverImageUrl === undefined && input.images && {
          coverImageUrl: input.images[0]
        })
      },
      include: {
        host: {
          include: {
            user: true
          }
        }
      }
    });

    // Log update
    await this.auditService.log({
      actorId: userId,
      actorRole: 'HOST',
      action: 'UPDATE',
      targetType: 'property',
      targetId: propertyId,
      changes: input,
      ipAddress: '',
      userAgent: ''
    });

    if (newStatus === PropertyStatus.PENDING_REVIEW && property.status === PropertyStatus.PUBLISHED) {
      await this.notificationService.create({
        userId,
        type: 'PROPERTY_APPROVED',
        title: 'Property Under Review',
        message: `Your property "${updated.title}" has been submitted for review due to significant changes.`,
        actionUrl: `/host/properties/${propertyId}`
      });
    }

    return updated;
  }

  /**
   * Get property by ID or slug
   */
  async getProperty(identifier: string, userId?: string) {
    const property = await prisma.property.findFirst({
      where: {
        OR: [
          { id: identifier },
          { slug: identifier }
        ]
      },
      include: {
        host: {
          include: {
            user: {
              select: {
                id: true,
                firstName: true,
                lastName: true,
                profileImageUrl: true,
                createdAt: true
              }
            }
          }
        },
        reviews: {
          where: { isPublished: true },
          include: {
            user: {
              select: {
                id: true,
                firstName: true,
                lastName: true,
                profileImageUrl: true
              }
            }
          },
          orderBy: { createdAt: 'desc' },
          take: 10
        }
      }
    });

    if (!property) {
      throw new Error('Property not found');
    }

    // Only show published properties to public
    if (!userId && property.status !== PropertyStatus.PUBLISHED) {
      throw new Error('Property not found');
    }

    // Allow host and admin to see any status
    const isOwner = userId && property.host.userId === userId;
    if (!isOwner && property.status !== PropertyStatus.PUBLISHED) {
      const user = userId ? await prisma.user.findUnique({ where: { id: userId } }) : null;
      const isAdmin = user?.role === 'SUPER_ADMIN';

      if (!isAdmin) {
        throw new Error('Property not found');
      }
    }

    // Increment view count for published properties
    if (property.status === PropertyStatus.PUBLISHED) {
      await prisma.property.update({
        where: { id: property.id },
        data: {
          viewCount: {
            increment: 1
          }
        }
      });
    }

    return property;
  }

  /**
   * Search properties with filters
   */
  async searchProperties(filters: PropertySearchInput) {
    const {
      query,
      city,
      country,
      checkIn,
      checkOut,
      guests,
      minPrice,
      maxPrice,
      bedrooms,
      bathrooms,
      propertyType,
      amenities,
      instantBooking,
      page = 1,
      limit = 20,
      sortBy = 'createdAt',
      sortOrder = 'desc'
    } = filters;

    const skip = (page - 1) * limit;

    // Build where clause
    const where: Prisma.PropertyWhereInput = {
      status: PropertyStatus.PUBLISHED,
      ...(query && {
        OR: [
          { title: { contains: query, mode: 'insensitive' } },
          { description: { contains: query, mode: 'insensitive' } },
          { city: { contains: query, mode: 'insensitive' } }
        ]
      }),
      ...(city && { city: { equals: city, mode: 'insensitive' } }),
      ...(country && { country }),
      ...(guests && { maxGuests: { gte: guests } }),
      ...(minPrice && { pricePerNight: { gte: minPrice } }),
      ...(maxPrice && { pricePerNight: { lte: maxPrice } }),
      ...(bedrooms && { bedrooms: { gte: bedrooms } }),
      ...(bathrooms && { bathrooms: { gte: bathrooms } }),
      ...(propertyType && { propertyType }),
      ...(instantBooking !== undefined && { instantBooking }),
      ...(amenities && amenities.length > 0 && {
        amenities: {
          array_contains: amenities
        }
      })
    };

    // Check availability if dates provided
    if (checkIn && checkOut) {
      // Find properties with no conflicting bookings
      const unavailablePropertyIds = await prisma.$queryRaw<{ property_id: string }[]>`
        SELECT DISTINCT property_id
        FROM bookings
        WHERE status NOT IN ('CANCELLED', 'REFUNDED')
          AND (
            (check_in < ${checkOut}::date AND check_out > ${checkIn}::date)
          )
      `;

      const unavailableIds = unavailablePropertyIds.map(p => p.property_id);

      if (unavailableIds.length > 0) {
        where.id = {
          notIn: unavailableIds
        };
      }
    }

    // Execute search
    const [properties, total] = await Promise.all([
      prisma.property.findMany({
        where,
        include: {
          host: {
            include: {
              user: {
                select: {
                  id: true,
                  firstName: true,
                  lastName: true,
                  profileImageUrl: true
                }
              }
            }
          }
        },
        orderBy: {
          [sortBy]: sortOrder
        },
        skip,
        take: limit
      }),
      prisma.property.count({ where })
    ]);

    return {
      properties,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      },
      filters: {
        query,
        city,
        country,
        checkIn,
        checkOut,
        guests,
        minPrice,
        maxPrice
      }
    };
  }

  /**
   * Get host properties
   */
  async getHostProperties(
    hostId: string,
    filters: {
      status?: PropertyStatus;
      page?: number;
      limit?: number;
    }
  ) {
    const { status, page = 1, limit = 20 } = filters;
    const skip = (page - 1) * limit;

    const where = {
      hostId,
      ...(status && { status })
    };

    const [properties, total] = await Promise.all([
      prisma.property.findMany({
        where,
        include: {
          _count: {
            select: {
              bookings: true,
              reviews: true
            }
          }
        },
        orderBy: {
          createdAt: 'desc'
        },
        skip,
        take: limit
      }),
      prisma.property.count({ where })
    ]);

    return {
      properties,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    };
  }

  /**
   * Delete property (soft delete - archive)
   */
  async deleteProperty(propertyId: string, userId: string) {
    const property = await prisma.property.findUnique({
      where: { id: propertyId },
      include: {
        host: true,
        bookings: {
          where: {
            status: {
              in: ['PENDING_PAYMENT', 'CONFIRMED', 'CHECKED_IN']
            }
          }
        }
      }
    });

    if (!property) {
      throw new Error('Property not found');
    }

    if (property.host.userId !== userId) {
      throw new Error('Unauthorized to delete this property');
    }

    // Check for active bookings
    if (property.bookings.length > 0) {
      throw new Error('Cannot delete property with active bookings');
    }

    // Archive instead of delete
    const archived = await prisma.property.update({
      where: { id: propertyId },
      data: {
        status: PropertyStatus.ARCHIVED
      }
    });

    // Update host property count
    await prisma.host.update({
      where: { id: property.hostId },
      data: {
        totalProperties: {
          decrement: 1
        }
      }
    });

    // Log deletion
    await this.auditService.log({
      actorId: userId,
      actorRole: 'HOST',
      action: 'DELETE',
      targetType: 'property',
      targetId: propertyId,
      ipAddress: '',
      userAgent: ''
    });

    return archived;
  }

  /**
   * Admin: Approve property
   */
  async approveProperty(propertyId: string, adminId: string, notes?: string) {
    const property = await prisma.property.findUnique({
      where: { id: propertyId },
      include: {
        host: {
          include: {
            user: true
          }
        }
      }
    });

    if (!property) {
      throw new Error('Property not found');
    }

    if (property.status !== PropertyStatus.PENDING_REVIEW) {
      throw new Error('Property is not pending review');
    }

    const approved = await prisma.property.update({
      where: { id: propertyId },
      data: {
        status: PropertyStatus.PUBLISHED,
        publishedAt: new Date()
      }
    });

    // Notify host
    await this.notificationService.create({
      userId: property.host.userId,
      type: 'PROPERTY_APPROVED',
      title: 'Property Approved',
      message: `Your property "${property.title}" has been approved and is now live!`,
      actionUrl: `/host/properties/${propertyId}`
    });

    // Log approval
    await this.auditService.log({
      actorId: adminId,
      actorRole: 'SUPER_ADMIN',
      action: 'APPROVE',
      targetType: 'property',
      targetId: propertyId,
      metadata: { notes },
      ipAddress: '',
      userAgent: ''
    });

    return approved;
  }

  /**
   * Admin: Reject property
   */
  async rejectProperty(propertyId: string, adminId: string, reason: string) {
    const property = await prisma.property.findUnique({
      where: { id: propertyId },
      include: {
        host: {
          include: {
            user: true
          }
        }
      }
    });

    if (!property) {
      throw new Error('Property not found');
    }

    const rejected = await prisma.property.update({
      where: { id: propertyId },
      data: {
        status: PropertyStatus.DRAFT,
        metadata: {
          ...(property.metadata as any || {}),
          rejectionReason: reason,
          rejectedAt: new Date().toISOString()
        }
      }
    });

    // Notify host
    await this.notificationService.create({
      userId: property.host.userId,
      type: 'PROPERTY_REJECTED',
      title: 'Property Rejected',
      message: `Your property "${property.title}" needs revisions. Reason: ${reason}`,
      actionUrl: `/host/properties/${propertyId}`
    });

    // Log rejection
    await this.auditService.log({
      actorId: adminId,
      actorRole: 'SUPER_ADMIN',
      action: 'REJECT',
      targetType: 'property',
      targetId: propertyId,
      metadata: { reason },
      ipAddress: '',
      userAgent: ''
    });

    return rejected;
  }

  /**
   * Admin: Suspend property
   */
  async suspendProperty(propertyId: string, adminId: string, reason: string) {
    const property = await prisma.property.findUnique({
      where: { id: propertyId },
      include: {
        host: {
          include: {
            user: true
          }
        }
      }
    });

    if (!property) {
      throw new Error('Property not found');
    }

    const suspended = await prisma.property.update({
      where: { id: propertyId },
      data: {
        status: PropertyStatus.SUSPENDED,
        metadata: {
          ...(property.metadata as any || {}),
          suspensionReason: reason,
          suspendedAt: new Date().toISOString()
        }
      }
    });

    // Notify host
    await this.notificationService.create({
      userId: property.host.userId,
      type: 'PROPERTY_REJECTED',
      title: 'Property Suspended',
      message: `Your property "${property.title}" has been suspended. Reason: ${reason}`,
      actionUrl: `/host/properties/${propertyId}`
    });

    // Log suspension
    await this.auditService.log({
      actorId: adminId,
      actorRole: 'SUPER_ADMIN',
      action: 'SUSPEND',
      targetType: 'property',
      targetId: propertyId,
      metadata: { reason },
      ipAddress: '',
      userAgent: ''
    });

    return suspended;
  }

  /**
   * Admin: Feature property
   */
  async featureProperty(
    propertyId: string,
    adminId: string,
    featured: boolean,
    duration?: number
  ) {
    const property = await prisma.property.findUnique({
      where: { id: propertyId }
    });

    if (!property) {
      throw new Error('Property not found');
    }

    const updated = await prisma.property.update({
      where: { id: propertyId },
      data: {
        isFeatured: featured,
        metadata: {
          ...(property.metadata as any || {}),
          featuredUntil: duration
            ? new Date(Date.now() + duration * 24 * 60 * 60 * 1000).toISOString()
            : null
        }
      }
    });

    // Log feature action
    await this.auditService.log({
      actorId: adminId,
      actorRole: 'SUPER_ADMIN',
      action: 'UPDATE',
      targetType: 'property',
      targetId: propertyId,
      metadata: { featured, duration },
      ipAddress: '',
      userAgent: ''
    });

    return updated;
  }

  /**
   * Get property availability for dates
   */
  async getAvailability(propertyId: string, startDate: Date, endDate: Date) {
    const property = await prisma.property.findUnique({
      where: { id: propertyId }
    });

    if (!property) {
      throw new Error('Property not found');
    }

    // Get blocked dates from availability table
    const blockedDates = await prisma.availability.findMany({
      where: {
        propertyId,
        date: {
          gte: startDate,
          lte: endDate
        },
        isAvailable: false
      }
    });

    // Get booked dates
    const bookings = await prisma.booking.findMany({
      where: {
        propertyId,
        status: {
          notIn: [PropertyStatus.CANCELLED, 'REFUNDED']
        },
        OR: [
          {
            checkIn: {
              lte: endDate
            },
            checkOut: {
              gte: startDate
            }
          }
        ]
      },
      select: {
        checkIn: true,
        checkOut: true,
        status: true
      }
    });

    return {
      property: {
        id: property.id,
        title: property.title
      },
      blockedDates: blockedDates.map(d => ({
        date: d.date,
        reason: d.notes
      })),
      bookings
    };
  }
}
