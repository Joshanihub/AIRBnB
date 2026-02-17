import { Request, Response } from 'express';
import prisma from '../config/db.js';
import { RoomCategory } from '@prisma/client';

export const getAllExperiences = async (req: Request, res: Response) => {
  try {
    const { category } = req.query;
    
    const experiences = await prisma.room.findMany({
      where: {
        category: RoomCategory.EXPERIENCE,
        is_active: true,
        is_published: true
      },
      include: {
        RoomImage: {
          select: {
            image_url: true
          }
        },
        users: {
          select: {
            id: true,
            email: true,
            name: true
          }
        }
      },
      orderBy: {
        created_at: 'desc'
      }
    });

    // Transform the data to match expected format
    const transformedExperiences = experiences.map(experience => {
      const roomImages = (experience as any).RoomImage || [];
      return {
        ...experience,
        images: roomImages.map((img: any) => img.image_url),
        RoomImage: undefined // Remove the nested RoomImage array
      };
    });

    res.json(transformedExperiences);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const getExperienceById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    
    const experience = await prisma.room.findFirst({
      where: {
        id: parseInt(id),
        category: RoomCategory.EXPERIENCE,
        is_active: true
      },
      include: {
        RoomImage: {
          select: {
            image_url: true
          }
        },
        users: {
          select: {
            id: true,
            email: true,
            name: true
          }
        }
      }
    });

    if (!experience) {
      return res.status(404).json({ message: "Experience not found" });
    }

    // Transform the data to match expected format
    const roomImages = (experience as any).RoomImage || [];
    const transformedExperience = {
      ...experience,
      images: roomImages.map((img: any) => img.image_url),
      RoomImage: undefined // Remove the nested RoomImage array
    };

    res.json(transformedExperience);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const createExperience = async (req: Request, res: Response) => {
  try {
    const { 
      name, 
      description, 
      category, 
      price_per_night: price, 
      capacity,
      address, 
      latitude, 
      longitude, 
      images 
    } = req.body;

    const experience = await prisma.room.create({
      data: {
        name,
        description,
        category: RoomCategory.EXPERIENCE,
        price_per_night: price,
        capacity: capacity || 1,
        address,
        latitude: latitude ? parseFloat(latitude) : null,
        longitude: longitude ? parseFloat(longitude) : null,
        is_active: true,
        is_published: true,
        owner_id: req.user?.id || 1, // Default to admin user if not authenticated
        RoomImage: images && images.length > 0 ? {
          create: images.map((imageUrl: string) => ({
            image_url: imageUrl
          }))
        } : undefined
      },
      include: {
        RoomImage: {
          select: {
            image_url: true
          }
        }
      }
    });

    // Transform the data to match expected format
    const transformedExperience = {
      ...experience,
      images: experience.RoomImage.map(img => img.image_url),
      RoomImage: undefined
    };

    res.status(201).json(transformedExperience);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const updateExperience = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { 
      name, 
      description, 
      price_per_night: price, 
      capacity,
      address, 
      latitude, 
      longitude 
    } = req.body;

    const experience = await prisma.room.update({
      where: {
        id: parseInt(id),
        category: RoomCategory.EXPERIENCE
      },
      data: {
        ...(name && { name }),
        ...(description !== undefined && { description }),
        ...(price !== undefined && { price_per_night: price }),
        ...(capacity !== undefined && { capacity }),
        ...(address !== undefined && { address }),
        ...(latitude !== undefined && { latitude: latitude ? parseFloat(latitude) : null }),
        ...(longitude !== undefined && { longitude: longitude ? parseFloat(longitude) : null })
      },
      include: {
        RoomImage: {
          select: {
            image_url: true
          }
        }
      }
    });

    // Transform the data to match expected format
    const transformedExperience = {
      ...experience,
      images: experience.RoomImage.map(img => img.image_url),
      RoomImage: undefined
    };

    res.json(transformedExperience);
  } catch (error: any) {
    if (error.code === 'P2025') {
      return res.status(404).json({ message: "Experience not found" });
    }
    res.status(500).json({ message: error.message });
  }
};

export const deleteExperience = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    
    await prisma.room.update({
      where: {
        id: parseInt(id),
        category: RoomCategory.EXPERIENCE
      },
      data: {
        is_active: false
      }
    });

    res.json({ message: "Experience deactivated successfully" });
  } catch (error: any) {
    if (error.code === 'P2025') {
      return res.status(404).json({ message: "Experience not found" });
    }
    res.status(500).json({ message: error.message });
  }
};

export default {
  getAllExperiences,
  getExperienceById,
  createExperience,
  updateExperience,
  deleteExperience
};
