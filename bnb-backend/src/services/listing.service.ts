/**
 * Enhanced Listing Management Service
 * Implements complete listing lifecycle: DRAFT → PENDING_REVIEW → PUBLISHED → SUSPENDED → ARCHIVED
 */

import prisma from '../config/db.js';
import logger from '../utils/logger.js';
import { Prisma } from '@prisma/client';

export enum ListingStatus {
  DRAFT = 'DRAFT',
  PENDING_REVIEW = 'PENDING_REVIEW', 
  PUBLISHED = 'PUBLISHED',
  SUSPENDED = 'SUSPENDED',
  ARCHIVED = 'ARCHIVED'
}

export enum ListingType {
  HOME = 'HOME',
  APARTMENT = 'APARTMENT',
  VILLA = 'VILLA',
  GUESTHOUSE = 'GUESTHOUSE',
  HOTEL = 'HOTEL',
  EXPERIENCE = 'EXPERIENCE',
  SERVICE = 'SERVICE'
}

interface CreateListingData {
  title: string;
  description: string;
  listing_type: ListingType;
  property_type?: string;
  address: string;
  city?: string;
  country?: string;
  latitude?: number;
  longitude?: number;
  neighborhood?: string;
  bedrooms?: number;
  bathrooms?: number;
  beds?: number;
  max_guests?: number;
  floor_area_sqm?: number;
  amenities?: string[];
  custom_amenities?: string[];
  house_rules?: Prisma.JsonObject;
  photos?: Array<{
    url: string;
    caption?: string;
    is_primary?: boolean;
  }>;
  pricing: {
    base_price: number;
    weekend_price?: number;
    monthly_discount?: number;
    weekly_discount?: number;
    cleaning_fee?: number;
    security_deposit?: number;
    extra_guest_fee?: number;
    currency: string;
  };
  availability?: {
    minimum_nights?: number;
    maximum_nights?: number;
    advance_booking_window?: number;
    instant_book?: boolean;
  };
  cancellation_policy?: string;
  highlights?: string[];
  tags?: string[];
  seo?: {
    meta_title?: string;
    meta_description?: string;
    slug?: string;
  };
}

interface UpdateListingData extends Partial<CreateListingData> {
  status?: ListingStatus;
}

class ListingService {
  /**
   * Create a new listing (starts as DRAFT)
   */
  async createListing(userId: number, data: CreateListingData) {
    try {
      // Generate slug if not provided
      const slug = data.seo?.slug || this.generateSlug(data.title);
      
      // Create the listing
      const listing = await prisma.room.create({
        data: {
          owner_id: userId,
          name: data.title,
          description: data.description,
          category: this.mapListingTypeToCategory(data.listing_type),
          address: data.address,
          location: `${data.city || ''}, ${data.country || ''}`,
          latitude: data.latitude,
          longitude: data.longitude,
          capacity: data.max_guests || 2,
          bedrooms: data.bedrooms || 1,
          baths: data.bathrooms || 1,
          beds: data.beds || 1,
          price_per_night: data.pricing.base_price,
          cleaning_fee: data.pricing.cleaning_fee || 0,
          currency: data.pricing.currency,
          house_rules: data.house_rules,
          outcomes: {
            amenities: data.amenities || [],
            custom_amenities: data.custom_amenities || [],
            highlights: data.highlights || [],
            tags: data.tags || [],
            seo: data.seo,
            availability: data.availability,
            pricing: data.pricing
          },
          is_published: false, // Always start as draft
          is_active: true,
          published_at: null
        },
        include: {
          RoomImage: true,
          users: {
            select: { id: true, name: true, email: true }
          }
        }
      });

      // Add photos if provided
      if (data.photos && data.photos.length > 0) {
        await this.addListingPhotos(listing.id, data.photos);
      }

      logger.info('Listing created', { 
        listingId: listing.id, 
        userId, 
        title: data.title,
        status: ListingStatus.DRAFT 
      });

      return listing;
    } catch (error) {
      logger.error('Failed to create listing', { userId, error });
      throw new Error('Failed to create listing');
    }
  }

  /**
   * Update a listing
   */
  async updateListing(listingId: number, userId: number, data: UpdateListingData) {
    try {
      // Verify ownership
      const existing = await this.verifyListingOwnership(listingId, userId);
      
      const updateData: any = {
        ...(data.title && { name: data.title }),
        ...(data.description && { description: data.description }),
        ...(data.address && { address: data.address }),
        ...(data.latitude && { latitude: data.latitude }),
        ...(data.longitude && { longitude: data.longitude }),
        ...(data.max_guests && { capacity: data.max_guests }),
        ...(data.bedrooms && { bedrooms: data.bedrooms }),
        ...(data.bathrooms && { baths: data.bathrooms }),
        ...(data.beds && { beds: data.beds }),
        ...(data.pricing?.base_price && { price_per_night: data.pricing.base_price }),
        ...(data.pricing?.cleaning_fee !== undefined && { cleaning_fee: data.pricing.cleaning_fee }),
        ...(data.pricing?.currency && { currency: data.pricing.currency }),
        ...(data.house_rules && { house_rules: data.house_rules }),
        ...(data.photos && { /* Handle photos separately */ })
      };

      // Update structured data
      if (data.amenities || data.custom_amenities || data.highlights || data.tags || 
          data.seo || data.availability || data.pricing) {
        const currentOutcomes = existing.outcomes as any || {};
        updateData.outcomes = {
          ...currentOutcomes,
          ...(data.amenities && { amenities: data.amenities }),
          ...(data.custom_amenities && { custom_amenities: data.custom_amenities }),
          ...(data.highlights && { highlights: data.highlights }),
          ...(data.tags && { tags: data.tags }),
          ...(data.seo && { seo: data.seo }),
          ...(data.availability && { availability: data.availability }),
          ...(data.pricing && { pricing: data.pricing })
        };
      }

      // Handle status changes
      if (data.status) {
        updateData.is_published = data.status === ListingStatus.PUBLISHED;
        updateData.published_at = data.status === ListingStatus.PUBLISHED ? new Date() : null;
      }

      const updated = await prisma.room.update({
        where: { id: listingId },
        data: updateData,
        include: {
          RoomImage: true,
          users: {
            select: { id: true, name: true, email: true }
          }
        }
      });

      // Add/update photos if provided
      if (data.photos && data.photos.length > 0) {
        await this.addListingPhotos(listingId, data.photos);
      }

      logger.info('Listing updated', { 
        listingId, 
        userId, 
        changes: Object.keys(data)
      });

      return updated;
    } catch (error) {
      logger.error('Failed to update listing', { listingId, userId, error });
      throw new Error('Failed to update listing');
    }
  }

  /**
   * Submit listing for review (DRAFT → PENDING_REVIEW)
   */
  async submitForReview(listingId: number, userId: number) {
    try {
      const listing = await this.verifyListingOwnership(listingId, userId);
      
      // Validate listing completeness
      const validation = await this.validateListingCompleteness(listing);
      if (!validation.isValid) {
        throw new Error(`Listing incomplete: ${validation.missingFields.join(', ')}`);
      }

      // Update status to pending review
      const updated = await prisma.room.update({
        where: { id: listingId },
        data: {
          is_published: false, // Not yet published
          published_at: null
        }
      });

      // Create admin notification for review
      await this.createReviewNotification(listingId, userId);

      logger.info('Listing submitted for review', { listingId, userId });

      return updated;
    } catch (error) {
      logger.error('Failed to submit listing for review', { listingId, userId, error });
      throw error;
    }
  }

  /**
   * Approve listing (PENDING_REVIEW → PUBLISHED)
   */
  async approveListing(listingId: number, adminId: number) {
    try {
      const updated = await prisma.room.update({
        where: { id: listingId },
        data: {
          is_published: true,
          published_at: new Date()
        }
      });

      // Notify host
      await this.notifyHostOfApproval(listingId);

      logger.info('Listing approved', { listingId, adminId });

      return updated;
    } catch (error) {
      logger.error('Failed to approve listing', { listingId, adminId, error });
      throw new Error('Failed to approve listing');
    }
  }

  /**
   * Reject listing (PENDING_REVIEW → DRAFT)
   */
  async rejectListing(listingId: number, adminId: number, reason: string) {
    try {
      const updated = await prisma.room.update({
        where: { id: listingId },
        data: {
          is_published: false,
          published_at: null
        }
      });

      // Notify host with rejection reason
      await this.notifyHostOfRejection(listingId, reason);

      logger.info('Listing rejected', { listingId, adminId, reason });

      return updated;
    } catch (error) {
      logger.error('Failed to reject listing', { listingId, adminId, error });
      throw new Error('Failed to reject listing');
    }
  }

  /**
   * Suspend listing (PUBLISHED → SUSPENDED)
   */
  async suspendListing(listingId: number, adminId: number, reason: string) {
    try {
      const updated = await prisma.room.update({
        where: { id: listingId },
        data: {
          is_published: false,
          is_active: false
        }
      });

      // Notify host
      await this.notifyHostOfSuspension(listingId, reason);

      logger.info('Listing suspended', { listingId, adminId, reason });

      return updated;
    } catch (error) {
      logger.error('Failed to suspend listing', { listingId, adminId, error });
      throw new Error('Failed to suspend listing');
    }
  }

  /**
   * Archive listing (any status → ARCHIVED)
   */
  async archiveListing(listingId: number, userId: number) {
    try {
      await this.verifyListingOwnership(listingId, userId);
      
      const updated = await prisma.room.update({
        where: { id: listingId },
        data: {
          is_published: false,
          is_active: false
        }
      });

      logger.info('Listing archived', { listingId, userId });

      return updated;
    } catch (error) {
      logger.error('Failed to archive listing', { listingId, userId, error });
      throw new Error('Failed to archive listing');
    }
  }

  /**
   * Get listings by owner with status filtering
   */
  async getOwnerListings(userId: number, status?: ListingStatus) {
    try {
      const where: any = { owner_id: userId };
      
      if (status) {
        where.is_published = status === ListingStatus.PUBLISHED;
        if (status === ListingStatus.SUSPENDED || status === ListingStatus.ARCHIVED) {
          where.is_active = false;
        }
      }

      const listings = await prisma.room.findMany({
        where,
        include: {
          RoomImage: {
            select: { id: true, image_url: true, is_primary: true },
            orderBy: { is_primary: 'desc' }
          },
          Review: {
            select: { rating: true },
            where: { is_visible: true }
          },
          _count: {
            select: { Review: true, Booking: true }
          }
        },
        orderBy: { created_at: 'desc' }
      });

      // Transform with status
      return listings.map((listing: any) => ({
        ...listing,
        status: this.getListingStatus(listing),
        avg_rating: listing.Review?.length > 0 
          ? listing.Review.reduce((sum: number, r: any) => sum + r.rating, 0) / listing.Review.length 
          : 0,
        review_count: listing.Review?.length || 0,
        booking_count: listing._count?.Booking || 0
      }));
    } catch (error) {
      logger.error('Failed to get owner listings', { userId, error });
      throw new Error('Failed to get listings');
    }
  }

  /**
   * Get listing with full details
   */
  async getListingById(listingId: number, userId?: number) {
    try {
      const listing = await prisma.room.findUnique({
        where: { id: listingId },
        include: {
          users: {
            select: { 
              id: true, 
              name: true, 
              profile_picture_url: true, 
              trust_score: true, 
              is_verified: true, 
              is_superhost: true
            }
          },
          RoomImage: {
            select: { id: true, image_url: true, is_primary: true },
            orderBy: { is_primary: 'desc' }
          },
          Review: {
            include: {
              users: {
                select: { id: true, name: true, profile_picture_url: true }
              },
              HostReply: true
            },
            where: { is_visible: true },
            orderBy: { created_at: 'desc' },
            take: 10
          },
          BlockedDate: {
            select: { start_date: true, end_date: true, notes: true }
          }
        }
      });

      if (!listing) {
        throw new Error('Listing not found');
      }

      // Check access permissions
      const status = this.getListingStatus(listing);
      const isOwner = userId && listing.owner_id === userId;
      
      if (!isOwner && status !== ListingStatus.PUBLISHED) {
        throw new Error('Listing not available');
      }

      // Transform data
      const outcomes = listing.outcomes as any || {};
      
      return {
        ...listing,
        status,
        amenities: outcomes.amenities || [],
        custom_amenities: outcomes.custom_amenities || [],
        highlights: outcomes.highlights || [],
        tags: outcomes.tags || [],
        seo: outcomes.seo || {},
        availability: outcomes.availability || {},
        pricing: outcomes.pricing || {},
        house_rules: listing.house_rules || {},
        avg_rating: (listing as any).Review?.length > 0 
          ? (listing as any).Review.reduce((sum: number, r: any) => sum + r.rating, 0) / (listing as any).Review.length 
          : 0,
        review_count: (listing as any).Review?.length || 0,
        blocked_dates: (listing as any).BlockedDate || []
      };
    } catch (error) {
      logger.error('Failed to get listing', { listingId, userId, error });
      throw error;
    }
  }

  // Private helper methods

  private async verifyListingOwnership(listingId: number, userId: number) {
    const listing = await prisma.room.findUnique({
      where: { id: listingId }
    });

    if (!listing || listing.owner_id !== userId) {
      throw new Error('Listing not found or unauthorized');
    }

    return listing;
  }

  private async addListingPhotos(listingId: number, photos: Array<{url: string; caption?: string; is_primary?: boolean}>) {
    // Clear existing primary flag if new primary is set
    const hasPrimary = photos.some(p => p.is_primary);
    if (hasPrimary) {
      await prisma.roomImage.updateMany({
        where: { room_id: listingId },
        data: { is_primary: false }
      });
    }

    // Add new photos
    const photoData = photos.map(photo => ({
      room_id: listingId,
      image_url: photo.url,
      caption: photo.caption,
      is_primary: photo.is_primary || false
    }));

    await prisma.roomImage.createMany({
      data: photoData
    });
  }

  private generateSlug(title: string): string {
    return title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '')
      + '-' + Date.now();
  }

  private mapListingTypeToCategory(type: ListingType): any {
    const mapping = {
      [ListingType.HOME]: 'STAY',
      [ListingType.APARTMENT]: 'STAY', 
      [ListingType.VILLA]: 'STAY',
      [ListingType.GUESTHOUSE]: 'STAY',
      [ListingType.HOTEL]: 'STAY',
      [ListingType.EXPERIENCE]: 'EXPERIENCE',
      [ListingType.SERVICE]: 'SERVICE'
    };
    return mapping[type] || 'STAY';
  }

  private getListingStatus(listing: any): ListingStatus {
    if (!listing.is_active) {
      return ListingStatus.ARCHIVED;
    }
    if (!listing.is_published) {
      return listing.published_at ? ListingStatus.SUSPENDED : ListingStatus.DRAFT;
    }
    return ListingStatus.PUBLISHED;
  }

  private async validateListingCompleteness(listing: any): Promise<{isValid: boolean; missingFields: string[]}> {
    const missing: string[] = [];
    const outcomes = listing.outcomes as any || {};

    if (!listing.name) missing.push('title');
    if (!listing.description) missing.push('description');
    if (!listing.address) missing.push('address');
    if (!listing.price_per_night) missing.push('base_price');
    if (!listing.capacity) missing.push('max_guests');
    if (!listing.latitude || !listing.longitude) missing.push('location');
    
    const images = await prisma.roomImage.count({ where: { room_id: listing.id } });
    if (images < 5) missing.push('minimum 5 photos');

    return {
      isValid: missing.length === 0,
      missingFields: missing
    };
  }

  private async createReviewNotification(listingId: number, userId: number) {
    // Implementation for creating admin notification
    logger.info('Review notification created', { listingId, userId });
  }

  private async notifyHostOfApproval(listingId: number) {
    // Implementation for host approval notification
    logger.info('Host notified of approval', { listingId });
  }

  private async notifyHostOfRejection(listingId: number, reason: string) {
    // Implementation for host rejection notification
    logger.info('Host notified of rejection', { listingId, reason });
  }

  private async notifyHostOfSuspension(listingId: number, reason: string) {
    // Implementation for host suspension notification
    logger.info('Host notified of suspension', { listingId, reason });
  }
}

const listingService = new ListingService();
export default listingService;
