import { Request, Response } from 'express';
import { PrismaClient, Role } from '@prisma/client';
import { AuthenticatedRequest } from '../middleware/rbac.middleware';

const prisma = new PrismaClient();

export const createProperty = async (req: AuthenticatedRequest, res: Response) => {
  try {
    if (!req.user || req.user.role !== 'host') {
      return res.status(403).json({ message: 'Only hosts can create properties' });
    }

    if (!req.user.host_approved) {
      return res.status(403).json({ message: 'Host account not approved' });
    }

    const {
      name,
      description,
      about_space,
      price_per_night,
      currency,
      capacity,
      bedrooms,
      beds,
      baths,
      address,
      latitude,
      longitude,
      self_check_in,
      house_rules,
      cancellation_policy,
      experience_tags,
      outcomes
    } = req.body;

    const property = await prisma.room.create({
      data: {
        owner_id: req.user.id,
        name,
        description,
        about_space,
        price_per_night: parseInt(price_per_night),
        currency: currency || 'USD',
        capacity: parseInt(capacity) || 2,
        bedrooms: parseInt(bedrooms) || 1,
        beds: parseInt(beds) || 1,
        baths: parseInt(baths) || 1,
        address,
        latitude: latitude ? parseFloat(latitude) : null,
        longitude: longitude ? parseFloat(longitude) : null,
        self_check_in: self_check_in || false,
        house_rules: house_rules || {},
        cancellation_policy,
        experience_tags: experience_tags || [],
        outcomes: outcomes || {},
        is_active: true,
        is_published: false // Requires admin review
      },
      include: {
        images: true
      }
    });

    res.status(201).json(property);
  } catch (error) {
    console.error('Create property error:', error);
    res.status(500).json({ message: 'Failed to create property' });
  }
};

export const getMyProperties = async (req: AuthenticatedRequest, res: Response) => {
  try {
    if (!req.user || (req.user.role !== 'host' && req.user.role !== 'super_admin')) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const properties = await prisma.room.findMany({
      where: req.user.role === 'super_admin' ? {} : { owner_id: req.user.id },
      include: {
        images: true,
        bookings: {
          select: {
            id: true,
            check_in: true,
            check_out: true,
            status: true,
            total_amount: true,
            user: {
              select: { name: true, email: true }
            }
          }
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

    res.json(properties);
  } catch (error) {
    console.error('Get properties error:', error);
    res.status(500).json({ message: 'Failed to fetch properties' });
  }
};

export const updateProperty = async (req: AuthenticatedRequest, res: Response) => {
  try {
    if (!req.user || (req.user.role !== 'host' && req.user.role !== 'super_admin')) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const { id } = req.params;
    const propertyId = parseInt(id);

    // Check ownership
    const existingProperty = await prisma.room.findUnique({
      where: { id: propertyId },
      select: { owner_id: true }
    });

    if (!existingProperty) {
      return res.status(404).json({ message: 'Property not found' });
    }

    if (req.user.role === 'host' && existingProperty.owner_id !== req.user.id) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const updateData = { ...req.body };
    
    // Remove fields that shouldn't be updated directly
    delete updateData.id;
    delete updateData.owner_id;
    delete updateData.created_at;
    delete updateData.published_at;

    // Convert numeric fields
    if (updateData.price_per_night) {
      updateData.price_per_night = parseInt(updateData.price_per_night);
    }
    if (updateData.capacity) {
      updateData.capacity = parseInt(updateData.capacity);
    }
    if (updateData.bedrooms) {
      updateData.bedrooms = parseInt(updateData.bedrooms);
    }
    if (updateData.beds) {
      updateData.beds = parseInt(updateData.beds);
    }
    if (updateData.baths) {
      updateData.baths = parseInt(updateData.baths);
    }
    if (updateData.latitude) {
      updateData.latitude = parseFloat(updateData.latitude);
    }
    if (updateData.longitude) {
      updateData.longitude = parseFloat(updateData.longitude);
    }

    const property = await prisma.room.update({
      where: { id: propertyId },
      data: updateData,
      include: {
        images: true
      }
    });

    res.json(property);
  } catch (error) {
    console.error('Update property error:', error);
    res.status(500).json({ message: 'Failed to update property' });
  }
};

export const deleteProperty = async (req: AuthenticatedRequest, res: Response) => {
  try {
    if (!req.user || (req.user.role !== 'host' && req.user.role !== 'super_admin')) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const { id } = req.params;
    const propertyId = parseInt(id);

    // Check ownership
    const existingProperty = await prisma.room.findUnique({
      where: { id: propertyId },
      select: { owner_id: true }
    });

    if (!existingProperty) {
      return res.status(404).json({ message: 'Property not found' });
    }

    if (req.user.role === 'host' && existingProperty.owner_id !== req.user.id) {
      return res.status(403).json({ message: 'Access denied' });
    }

    // Check if property has active bookings
    const activeBookings = await prisma.booking.count({
      where: {
        room_id: propertyId,
        status: { in: ['pending', 'confirmed', 'checked_in'] }
      }
    });

    if (activeBookings > 0) {
      return res.status(400).json({ 
        message: 'Cannot delete property with active bookings' 
      });
    }

    await prisma.room.delete({
      where: { id: propertyId }
    });

    res.json({ message: 'Property deleted successfully' });
  } catch (error) {
    console.error('Delete property error:', error);
    res.status(500).json({ message: 'Failed to delete property' });
  }
};

export const getPropertyBookings = async (req: AuthenticatedRequest, res: Response) => {
  try {
    if (!req.user || (req.user.role !== 'host' && req.user.role !== 'super_admin')) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const { id } = req.params;
    const propertyId = parseInt(id);

    // Check ownership
    const property = await prisma.room.findUnique({
      where: { id: propertyId },
      select: { owner_id: true }
    });

    if (!property) {
      return res.status(404).json({ message: 'Property not found' });
    }

    if (req.user.role === 'host' && property.owner_id !== req.user.id) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const bookings = await prisma.booking.findMany({
      where: { room_id: propertyId },
      include: {
        user: {
          select: { name: true, email: true, phone: true }
        },
        payment: {
          select: { status: true, amount: true, paid_at: true }
        },
        review: {
          select: { rating: true, comment: true }
        }
      },
      orderBy: { created_at: 'desc' }
    });

    res.json(bookings);
  } catch (error) {
    console.error('Get property bookings error:', error);
    res.status(500).json({ message: 'Failed to fetch bookings' });
  }
};

export const publishProperty = async (req: AuthenticatedRequest, res: Response) => {
  try {
    if (!req.user || req.user.role !== 'host') {
      return res.status(403).json({ message: 'Only hosts can publish properties' });
    }

    const { id } = req.params;
    const propertyId = parseInt(id);

    // Check ownership and approval
    const property = await prisma.room.findUnique({
      where: { id: propertyId },
      select: { owner_id: true, is_published: true }
    });

    if (!property) {
      return res.status(404).json({ message: 'Property not found' });
    }

    if (property.owner_id !== req.user.id) {
      return res.status(403).json({ message: 'Access denied' });
    }

    if (property.is_published) {
      return res.status(400).json({ message: 'Property already published' });
    }

    // Check if host is approved
    const host = await prisma.user.findUnique({
      where: { id: req.user.id },
      select: { host_approved: true }
    });

    if (!host?.host_approved) {
      return res.status(403).json({ message: 'Host account not approved' });
    }

    const updatedProperty = await prisma.room.update({
      where: { id: propertyId },
      data: {
        is_published: true,
        published_at: new Date()
      }
    });

    res.json(updatedProperty);
  } catch (error) {
    console.error('Publish property error:', error);
    res.status(500).json({ message: 'Failed to publish property' });
  }
};
