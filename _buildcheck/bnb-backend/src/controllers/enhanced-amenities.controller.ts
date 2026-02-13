import { Request, Response } from 'express';
import logger from '../utils/logger.js';
import prisma from '../config/db.js';

interface AmenityGroup {
  id: string;
  name: string;
  icon: string;
  amenities: Amenity[];
}

interface Amenity {
  id: number;
  name: string;
  icon: string;
  category: string;
  description?: string;
  is_included: boolean;
  popularity_score: number;
}

// Amenity groups with comprehensive coverage
const AMENITY_GROUPS = {
  bathroom: {
    id: 'bathroom',
    name: 'Bathroom',
    icon: '🚿',
    amenities: [
      'Hair dryer', 'Cleaning products', 'Body wash', 'Hot water', 'Shower gel', 
      'Toilet paper', 'Towels', 'Bathrobe', 'Slippers'
    ]
  },
  bedroom: {
    id: 'bedroom_laundry',
    name: 'Bedroom & Laundry',
    icon: '🛏️',
    amenities: [
      'Washer', 'Essentials', 'Bed linens', 'Extra pillows', 'Blankets', 
      'Mosquito net', 'Wardrobe', 'Hangers', 'Iron', 'Drying rack'
    ]
  },
  entertainment: {
    id: 'entertainment',
    name: 'Entertainment',
    icon: '📺',
    amenities: [
      'Smart TV', 'Netflix', 'Bluetooth sound system', 'Gym equipment', 
      'Board games', 'Books', 'Video games', 'Projector'
    ]
  },
  family: {
    id: 'family',
    name: 'Family',
    icon: '👨‍👩‍👧‍👦',
    amenities: [
      'Crib', 'Baby safety gates', 'Babysitter recommendations', 'High chair', 
      'Baby bath', 'Children toys', 'Playground'
    ]
  },
  heating_cooling: {
    id: 'heating_cooling',
    name: 'Heating & Cooling',
    icon: '🌡️',
    amenities: [
      'Fans', 'Heating', 'Air conditioning', 'Central heating', 'Portable fans'
    ]
  },
  safety: {
    id: 'safety',
    name: 'Safety',
    icon: '🛡️',
    amenities: [
      'CCTV', 'Fire extinguisher', 'Smoke alarm', 'Carbon monoxide alarm', 
      'First aid kit', 'Safe', 'Emergency exit'
    ]
  },
  internet_office: {
    id: 'internet_office',
    name: 'Internet & Office',
    icon: '💻',
    amenities: [
      'Wifi', 'Dedicated workspace', 'Ethernet connection', 'Printer', 
      'Office chair', 'Desk', 'Monitor'
    ]
  },
  kitchen_dining: {
    id: 'kitchen_dining',
    name: 'Kitchen & Dining',
    icon: '🍳',
    amenities: [
      'Fully equipped kitchen', 'Refrigerator', 'Microwave', 'Oven', 
      'Coffee maker', 'Dining table', 'Dishes', 'Cookware', 'Dishwasher'
    ]
  },
  outdoor: {
    id: 'outdoor',
    name: 'Outdoor',
    icon: '🌳',
    amenities: [
      'Balcony', 'Backyard', 'Outdoor furniture', 'BBQ grill', 
      'Garden', 'Patio', 'Terrace', 'Sun deck'
    ]
  },
  parking_facilities: {
    id: 'parking_facilities',
    name: 'Parking & Facilities',
    icon: '🚗',
    amenities: [
      'Garage', 'Pool', 'Elevator', 'Gym', 'Free parking', 
      'Private parking', 'EV charger', 'Bike storage'
    ]
  },
  services: {
    id: 'services',
    name: 'Services',
    icon: '🛎️',
    amenities: [
      'Luggage drop-off', 'Long-term stays', 'Self check-in', 'Housekeeping', 
      'Concierge service', 'Daily housekeeping', 'Airport shuttle'
    ]
  },
  accessibility: {
    id: 'accessibility',
    name: 'Accessibility',
    icon: '♿',
    amenities: [
      'Wheelchair accessible', 'Step-free access', 'Wide doorway', 
      'Grab bars', 'Accessible bathroom', 'Ramp access'
    ]
  }
};

export const getAllAmenities = async (req: Request, res: Response) => {
  try {
    // Get amenities from database with popularity scores
    const dbAmenities = await prisma.$queryRaw`
      SELECT 
        ra.id,
        ra.name,
        COUNT(rs.room_id) as usage_count
      FROM room_amenities ra
      LEFT JOIN room_service rs ON ra.id = rs.service_id
      GROUP BY ra.id, ra.name
      ORDER BY usage_count DESC
    `;
    
    const amenityUsage = (dbAmenities as any[]).reduce((acc, amenity) => {
      acc[amenity.name.toLowerCase()] = amenity.usage_count;
      return acc;
    }, {} as { [key: string]: number });
    
    // Build grouped amenities response
    const groups: AmenityGroup[] = Object.values(AMENITY_GROUPS).map(group => ({
      id: group.id,
      name: group.name,
      icon: group.icon,
      amenities: group.amenities.map(name => ({
        id: getAmenityId(name),
        name,
        icon: getAmenityIcon(name),
        category: group.id,
        description: getAmenityDescription(name),
        is_included: amenityUsage[name.toLowerCase()] > 0,
        popularity_score: amenityUsage[name.toLowerCase()] || 0
      }))
    }));
    
    res.json({ groups });
    
  } catch (error: any) {
    logger.error('Get All Amenities Error: ' + error.message);
    res.status(500).json({ message: "Failed to retrieve amenities." });
  }
};

export const filterByAmenities = async (req: Request, res: Response) => {
  const { amenities, must_have_all = false, exclude_unavailable = true } = req.body;
  
  try {
    if (!amenities || !Array.isArray(amenities) || amenities.length === 0) {
      return res.status(400).json({ message: "Amenities array is required" });
    }
    
    const amenityNames = amenities.map(a => typeof a === 'string' ? a : a.name);
    
    // Build query based on filter preferences
    const whereClause: any = {
      is_published: true,
      is_active: true
    };
    
    if (must_have_all) {
      // Must have ALL specified amenities
      whereClause.RoomService = {
        every: {
          RoomAmenity: {
            name: { in: amenityNames }
          }
        }
      };
    } else {
      // Must have AT LEAST ONE of the specified amenities
      whereClause.RoomService = {
        some: {
          RoomAmenity: {
            name: { in: amenityNames }
          }
        }
      };
    }
    
    // Get matching stays
    const stays = await prisma.room.findMany({
      where: whereClause,
      include: {
        users: {
          select: { id: true, name: true, is_superhost: true, trust_score: true }
        },
        RoomImage: {
          where: { is_primary: true },
          take: 1
        },
        RoomService: {
          include: { RoomAmenity: true }
        },
        _count: {
          select: { Booking: true, Review: true }
        }
      }
    });
    
    // Get all available amenities for comparison
    const allAvailableAmenities = await prisma.roomAmenity.findMany({
      include: {
        RoomService: {
          select: { room_id: true }
        }
      }
    });
    
    const availableAmenities = allAvailableAmenities.map(amenity => ({
      id: amenity.id,
      name: amenity.name,
      icon: getAmenityIcon(amenity.name),
      category: getAmenityCategory(amenity.name),
      popularity_score: amenity.RoomService.length
    }));
    
    // Find unavailable amenities (those with 0 usage)
    const unavailableAmenities = availableAmenities.filter(
      amenity => amenity.popularity_score === 0
    );
    
    res.json({
      stays: stays.map(stay => ({
        ...stay,
        amenities: stay.RoomService?.map((rs: any) => rs.RoomAmenity) || [],
        images: stay.RoomImage || [],
        review_count: stay._count?.Review || 0
      })),
      total: stays.length,
      matching_amenities: availableAmenities.filter(a => 
        amenityNames.includes(a.name)
      ),
      unavailable_amenities: exclude_unavailable ? unavailableAmenities : []
    });
    
  } catch (error: any) {
    logger.error('Filter By Amenities Error: ' + error.message);
    res.status(500).json({ message: "Failed to filter stays by amenities." });
  }
};

export const getPopularAmenities = async (req: Request, res: Response) => {
  const { limit = 20, category } = req.query;
  
  try {
    const limitNum = parseInt(limit as string);
    
    let query = `
      SELECT 
        ra.id,
        ra.name,
        COUNT(rs.room_id) as usage_count,
        AVG(r.avg_rating) as avg_rating
      FROM room_amenities ra
      LEFT JOIN room_service rs ON ra.id = rs.service_id
      LEFT JOIN rooms r ON rs.room_id = r.id
      WHERE r.is_published = true
    `;
    
    const params: any[] = [];
    
    if (category) {
      query += ` AND ra.name LIKE ?`;
      params.push(`%${category}%`);
    }
    
    query += `
      GROUP BY ra.id, ra.name
      ORDER BY usage_count DESC, avg_rating DESC
      LIMIT ?
    `;
    params.push(limitNum);
    
    const popularAmenities = await prisma.$queryRawUnsafe(query, ...params);
    
    const amenities = (popularAmenities as any[]).map(amenity => ({
      id: amenity.id,
      name: amenity.name,
      icon: getAmenityIcon(amenity.name),
      category: getAmenityCategory(amenity.name),
      popularity_score: amenity.usage_count,
      avg_rating: parseFloat(amenity.avg_rating) || 0,
      is_included: amenity.usage_count > 0
    }));
    
    res.json(amenities);
    
  } catch (error: any) {
    logger.error('Get Popular Amenities Error: ' + error.message);
    res.status(500).json({ message: "Failed to get popular amenities." });
  }
};

export const updateRoomAmenities = async (req: Request, res: Response) => {
  const { id } = req.params;
  const { amenities } = req.body;
  const userId = (req as any).user.id;
  
  try {
    if (!amenities || !Array.isArray(amenities)) {
      return res.status(400).json({ message: "Amenities array is required" });
    }
    
    // Verify room ownership
    const room = await prisma.room.findFirst({
      where: { id: parseInt(id), owner_id: userId }
    });
    
    if (!room) {
      return res.status(404).json({ message: "Room not found or unauthorized" });
    }
    
    // Delete existing amenities
    await prisma.roomService.deleteMany({
      where: { room_id: parseInt(id) }
    });
    
    // Add new amenities
    const amenityPromises = amenities.map(async (amenityName: string) => {
      // Find or create amenity
      let amenity = await prisma.roomAmenity.findFirst({
        where: { name: amenityName }
      });
      
      if (!amenity) {
        amenity = await prisma.roomAmenity.create({
          data: { name: amenityName }
        });
      }
      
      // Link to room
      return prisma.roomService.create({
        data: {
          room_id: parseInt(id),
          service_id: amenity.id
        }
      });
    });
    
    await Promise.all(amenityPromises);
    
    res.json({ message: "Room amenities updated successfully" });
    
  } catch (error: any) {
    logger.error('Update Room Amenities Error: ' + error.message);
    res.status(500).json({ message: "Failed to update room amenities." });
  }
};

// Helper functions

function getAmenityId(name: string): number {
  // Generate consistent ID based on name
  return name.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
}

function getAmenityIcon(name: string): string {
  const iconMap: { [key: string]: string } = {
    'hair dryer': '💨',
    'cleaning products': '🧹',
    'body wash': '🧼',
    'hot water': '🚿',
    'shower gel': '🧴',
    'toilet paper': '🧻',
    'towels': '🏖️',
    'bathrobe': '👘',
    'slippers': '👡',
    'washer': '🌊',
    'essentials': '🛏️',
    'bed linens': '🛏️',
    'extra pillows': '🔲',
    'blankets': '🟦',
    'mosquito net': '🦟',
    'wardrobe': '🚪',
    'hangers': '🥋',
    'iron': '🔥',
    'drying rack': '🤚',
    'smart tv': '📺',
    'netflix': '🎬',
    'bluetooth sound system': '🔊',
    'gym equipment': '💪',
    'board games': '🎲',
    'books': '📚',
    'video games': '🎮',
    'projector': '📽️',
    'crib': '👶',
    'baby safety gates': '🚪',
    'babysitter recommendations': '👩‍🍼',
    'high chair': '🪑',
    'baby bath': '🛁',
    'children toys': '🧸',
    'playground': '🎠',
    'fans': '💨',
    'heating': '🔥',
    'air conditioning': '❄️',
    'central heating': '🏠',
    'portable fans': '🌀',
    'cctv': '📹',
    'fire extinguisher': '🧯',
    'smoke alarm': '🚨',
    'carbon monoxide alarm': '⚠️',
    'first aid kit': '🏥',
    'safe': '🔐',
    'emergency exit': '🚪',
    'wifi': '📶',
    'dedicated workspace': '💻',
    'ethernet connection': '🔌',
    'printer': '🖨️',
    'office chair': '🪑',
    'desk': '🪑',
    'monitor': '🖥️',
    'fully equipped kitchen': '🍳',
    'refrigerator': '❄️',
    'microwave': '📦',
    'oven': '🔥',
    'coffee maker': '☕',
    'dining table': '🍽️',
    'dishes': '🍽️',
    'cookware': '🍳',
    'dishwasher': '🌊',
    'balcony': '🌅',
    'backyard': '🏡',
    'outdoor furniture': '🪑',
    'bbq grill': '🍖',
    'garden': '🌺',
    'patio': '🪴',
    'terrace': '🏞️',
    'sun deck': '☀️',
    'garage': '🚗',
    'pool': '🏊',
    'elevator': '🛗',
    'gym': '💪',
    'free parking': '🅿️',
    'private parking': '🚙',
    'ev charger': '🔋',
    'bike storage': '🚲',
    'luggage drop-off': '🧳',
    'long-term stays': '📅',
    'self check-in': '🔑',
    'housekeeping': '🧹',
    'concierge service': '🛎️',
    'daily housekeeping': '🏨',
    'airport shuttle': '🚌',
    'wheelchair accessible': '♿',
    'step-free access': '🚶',
    'wide doorway': '🚪',
    'grab bars': '🤚',
    'accessible bathroom': '🚻',
    'ramp access': '📐'
  };
  
  return iconMap[name.toLowerCase()] || '🏠';
}

function getAmenityDescription(name: string): string {
  const descriptions: { [key: string]: string } = {
    'hair dryer': 'Hair dryer provided in the bathroom',
    'wifi': 'High-speed wireless internet',
    'air conditioning': 'Air conditioning system for comfort',
    'pool': 'Swimming pool available for guests',
    'free parking': 'Free parking space available',
    'self check-in': 'Check in yourself with a lockbox',
    'kitchen': 'Full kitchen available for cooking',
    'washer': 'Washing machine for laundry',
    'dedicated workspace': 'Desk area suitable for working'
  };
  
  return descriptions[name.toLowerCase()] || `${name} available`;
}

function getAmenityCategory(name: string): string {
  for (const [categoryId, group] of Object.entries(AMENITY_GROUPS)) {
    if (group.amenities.includes(name)) {
      return categoryId;
    }
  }
  return 'other';
}
