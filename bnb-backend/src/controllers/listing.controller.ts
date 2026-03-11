/**
 * Enhanced Listing Controller
 * Handles complete listing lifecycle management
 */

import { Request, Response } from 'express';
import logger from '../utils/logger.js';
import listingService, { ListingStatus, ListingType } from '../services/listing.service.js';
import { requirePermission } from '../middleware/permissions.middleware.js';
import { Permission } from '@prisma/client';

export const createListing = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.id;
    const listingData = req.body;

    const listing = await listingService.createListing(userId, listingData);

    res.status(201).json({
      success: true,
      data: listing,
      message: 'Listing created successfully'
    });
  } catch (error: any) {
    logger.error('Create listing failed', { error: error.message, userId: (req as any).user.id });
    res.status(400).json({
      success: false,
      error: 'creation_failed',
      message: error.message
    });
  }
};

export const updateListing = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const userId = (req as any).user.id;
    const updateData = req.body;

    const listing = await listingService.updateListing(parseInt(id), userId, updateData);

    res.json({
      success: true,
      data: listing,
      message: 'Listing updated successfully'
    });
  } catch (error: any) {
    logger.error('Update listing failed', { error: error.message, listingId: req.params.id });
    res.status(400).json({
      success: false,
      error: 'update_failed',
      message: error.message
    });
  }
};

export const getListing = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const userId = (req as any).user?.id;

    const listing = await listingService.getListingById(parseInt(id), userId);

    res.json({
      success: true,
      data: listing
    });
  } catch (error: any) {
    logger.error('Get listing failed', { error: error.message, listingId: req.params.id });
    
    if (error.message === 'Listing not found') {
      return res.status(404).json({
        success: false,
        error: 'not_found',
        message: 'Listing not found'
      });
    }
    
    if (error.message === 'Listing not available') {
      return res.status(403).json({
        success: false,
        error: 'not_available',
        message: 'Listing not available'
      });
    }

    res.status(500).json({
      success: false,
      error: 'fetch_failed',
      message: 'Failed to fetch listing'
    });
  }
};

export const getMyListings = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.id;
    const { status, page = 1, limit = 20 } = req.query;

    const listings = await listingService.getOwnerListings(
      userId, 
      status as ListingStatus
    );

    // Pagination
    const startIndex = (Number(page) - 1) * Number(limit);
    const endIndex = startIndex + Number(limit);
    const paginatedListings = listings.slice(startIndex, endIndex);

    res.json({
      success: true,
      data: {
        listings: paginatedListings,
        pagination: {
          page: Number(page),
          limit: Number(limit),
          total: listings.length,
          pages: Math.ceil(listings.length / Number(limit))
        }
      }
    });
  } catch (error: any) {
    logger.error('Get my listings failed', { error: error.message, userId: (req as any).user.id });
    res.status(500).json({
      success: false,
      error: 'fetch_failed',
      message: 'Failed to fetch your listings'
    });
  }
};

export const submitForReview = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const userId = (req as any).user.id;

    const listing = await listingService.submitForReview(parseInt(id), userId);

    res.json({
      success: true,
      data: listing,
      message: 'Listing submitted for review'
    });
  } catch (error: any) {
    logger.error('Submit for review failed', { error: error.message, listingId: req.params.id });
    res.status(400).json({
      success: false,
      error: 'submission_failed',
      message: error.message
    });
  }
};

// Admin-only endpoints
export const approveListing = [
  requirePermission(Permission.listings_publish),
  async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const adminId = (req as any).user.id;

      const listing = await listingService.approveListing(parseInt(id), adminId);

      res.json({
        success: true,
        data: listing,
        message: 'Listing approved and published'
      });
    } catch (error: any) {
      logger.error('Approve listing failed', { error: error.message, listingId: req.params.id });
      res.status(400).json({
        success: false,
        error: 'approval_failed',
        message: error.message
      });
    }
  }
];

export const rejectListing = [
  requirePermission(Permission.listings_publish),
  async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const { reason } = req.body;
      const adminId = (req as any).user.id;

      if (!reason) {
        return res.status(400).json({
          success: false,
          error: 'missing_reason',
          message: 'Rejection reason is required'
        });
      }

      const listing = await listingService.rejectListing(parseInt(id), adminId, reason);

      res.json({
        success: true,
        data: listing,
        message: 'Listing rejected'
      });
    } catch (error: any) {
      logger.error('Reject listing failed', { error: error.message, listingId: req.params.id });
      res.status(400).json({
        success: false,
        error: 'rejection_failed',
        message: error.message
      });
    }
  }
];

export const suspendListing = [
  requirePermission(Permission.listings_update),
  async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const { reason } = req.body;
      const adminId = (req as any).user.id;

      if (!reason) {
        return res.status(400).json({
          success: false,
          error: 'missing_reason',
          message: 'Suspension reason is required'
        });
      }

      const listing = await listingService.suspendListing(parseInt(id), adminId, reason);

      res.json({
        success: true,
        data: listing,
        message: 'Listing suspended'
      });
    } catch (error: any) {
      logger.error('Suspend listing failed', { error: error.message, listingId: req.params.id });
      res.status(400).json({
        success: false,
        error: 'suspension_failed',
        message: error.message
      });
    }
  }
];

export const archiveListing = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const userId = (req as any).user.id;

    const listing = await listingService.archiveListing(parseInt(id), userId);

    res.json({
      success: true,
      data: listing,
      message: 'Listing archived'
    });
  } catch (error: any) {
    logger.error('Archive listing failed', { error: error.message, listingId: req.params.id });
    res.status(400).json({
      success: false,
      error: 'archive_failed',
      message: error.message
    });
  }
};

// Public listing search (for marketplace)
export const searchListings = async (req: Request, res: Response) => {
  try {
    const {
      query,
      location,
      check_in,
      check_out,
      guests,
      min_price,
      max_price,
      listing_type,
      amenities,
      page = 1,
      limit = 20
    } = req.query;

    // This would integrate with the search service
    // For now, return basic published listings
    const listings = await listingService.getOwnerListings(0); // Get all published

    const filteredListings = listings.filter(listing => {
      if (listing.status !== ListingStatus.PUBLISHED) return false;
      if (min_price && listing.price_per_night < Number(min_price)) return false;
      if (max_price && listing.price_per_night > Number(max_price)) return false;
      if (guests && listing.capacity < Number(guests)) return false;
      return true;
    });

    // Pagination
    const startIndex = (Number(page) - 1) * Number(limit);
    const endIndex = startIndex + Number(limit);
    const paginatedListings = filteredListings.slice(startIndex, endIndex);

    res.json({
      success: true,
      data: {
        listings: paginatedListings,
        pagination: {
          page: Number(page),
          limit: Number(limit),
          total: filteredListings.length,
          pages: Math.ceil(filteredListings.length / Number(limit))
        },
        filters: {
          query,
          location,
          check_in,
          check_out,
          guests,
          min_price,
          max_price,
          listing_type,
          amenities
        }
      }
    });
  } catch (error: any) {
    logger.error('Search listings failed', { error: error.message });
    res.status(500).json({
      success: false,
      error: 'search_failed',
      message: 'Failed to search listings'
    });
  }
};

// Get listing types and categories
export const getListingTypes = async (req: Request, res: Response) => {
  try {
    const types = Object.values(ListingType).map(type => ({
      value: type,
      label: type.charAt(0) + type.slice(1).toLowerCase().replace(/_/g, ' '),
      description: getListingTypeDescription(type)
    }));

    res.json({
      success: true,
      data: types
    });
  } catch (error: any) {
    logger.error('Get listing types failed', { error: error.message });
    res.status(500).json({
      success: false,
      error: 'fetch_failed',
      message: 'Failed to fetch listing types'
    });
  }
};

// Get listing statuses
export const getListingStatuses = async (req: Request, res: Response) => {
  try {
    const statuses = Object.values(ListingStatus).map(status => ({
      value: status,
      label: status.charAt(0) + status.slice(1).toLowerCase().replace(/_/g, ' '),
      description: getListingStatusDescription(status),
      color: getStatusColor(status)
    }));

    res.json({
      success: true,
      data: statuses
    });
  } catch (error: any) {
    logger.error('Get listing statuses failed', { error: error.message });
    res.status(500).json({
      success: false,
      error: 'fetch_failed',
      message: 'Failed to fetch listing statuses'
    });
  }
};

// Helper functions
function getListingTypeDescription(type: ListingType): string {
  const descriptions = {
    [ListingType.HOME]: 'Entire house or residential property',
    [ListingType.APARTMENT]: 'Self-contained apartment or flat',
    [ListingType.VILLA]: 'Luxury villa with premium amenities',
    [ListingType.GUESTHOUSE]: 'Private room in guesthouse',
    [ListingType.HOTEL]: 'Hotel room or suite',
    [ListingType.EXPERIENCE]: 'Activity or tour experience',
    [ListingType.SERVICE]: 'Professional service offering'
  };
  return descriptions[type] || '';
}

function getListingStatusDescription(status: ListingStatus): string {
  const descriptions = {
    [ListingStatus.DRAFT]: 'Listing is being created and not yet submitted',
    [ListingStatus.PENDING_REVIEW]: 'Listing is under admin review',
    [ListingStatus.PUBLISHED]: 'Listing is live and bookable',
    [ListingStatus.SUSPENDED]: 'Listing is temporarily suspended',
    [ListingStatus.ARCHIVED]: 'Listing is archived and not visible'
  };
  return descriptions[status] || '';
}

function getStatusColor(status: ListingStatus): string {
  const colors = {
    [ListingStatus.DRAFT]: 'gray',
    [ListingStatus.PENDING_REVIEW]: 'yellow',
    [ListingStatus.PUBLISHED]: 'green',
    [ListingStatus.SUSPENDED]: 'red',
    [ListingStatus.ARCHIVED]: 'gray'
  };
  return colors[status] || 'gray';
}
