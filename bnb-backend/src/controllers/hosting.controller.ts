import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

/**
 * Hosting Platform Pipelines
 */

// 🏠 Host a Stay
export const createStayListing = async (req: Request, res: Response) => {
  try {
    const { name, description, price_per_night, capacity, address, lat, lng, amenities, house_rules } = req.body;
    const userId = (req as any).user.id;

    // Validation: Ensure user is at least a verified host or upgrade their role
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (user?.role === 'CLIENT') {
      await prisma.user.update({
        where: { id: userId },
        data: { role: 'HOST' }
      });
    }

    const listing = await prisma.room.create({
      data: {
        owner_id: userId,
        name,
        description,
        price_per_night,
        capacity,
        address,
        latitude: lat,
        longitude: lng,
        house_rules: house_rules || {},
        is_published: false, // Start as draft
      }
    });

    // Add Amenities
    if (amenities && Array.isArray(amenities)) {
      // Logic to link amenities
    }

    res.status(201).json({
      success: true,
      message: "Stay listing draft created.",
      data: listing
    });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// 🎭 Host an Experience
export const createExperienceListing = async (req: Request, res: Response) => {
  try {
    const { title, description, category, price, duration, capacity, itinerary, location } = req.body;
    const userId = (req as any).user.id;

    const experience = await prisma.experience.create({
      data: {
        host_id: userId,
        title,
        description,
        category,
        price_per_guest: price,
        duration_minutes: duration,
        max_capacity: capacity,
        location_address: location,
        itinerary: itinerary || [],
        status: 'pending' // Experiences require manual review for quality
      }
    });

    res.status(201).json({
      success: true,
      message: "Experience submitted for review.",
      data: experience
    });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// 🛠 Host a Service (Local Expert, Cleaning, Chauffeur)
// Using OutcomeCategory as a proxy for Services for now as per schema
export const registerService = async (req: Request, res: Response) => {
  try {
    const { name, description, categoryId } = req.body;
    const userId = (req as any).user.id;

    // Logic to register a specialized host service
    // This connects to the 'BusinessService' model or similar
    res.json({ success: true, message: "Service registration logic under expansion." });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
};

export const getHostAnalytics = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.id;

    const earnings = await prisma.booking.aggregate({
      where: { room: { owner_id: userId }, status: 'checked_out' },
      _sum: { total_amount: true }
    });

    const totalBookings = await prisma.booking.count({
      where: { room: { owner_id: userId } }
    });

    res.json({
      success: true,
      data: {
        total_earnings: earnings._sum.total_amount || 0,
        total_bookings: totalBookings,
        performance_score: 98, // Mocked for now
        next_milestone: "Superhost in 12 days"
      }
    });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
};
