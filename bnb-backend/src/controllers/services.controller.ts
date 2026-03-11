import { Request, Response } from 'express';
import prisma from '../config/db.js';
import logger from '../utils/logger.js';

export const getServices = async (req: Request, res: Response) => {
  try {
    const services = await prisma.service.findMany({
      where: { 
        is_published: true,
        is_active: true 
      },
      include: {
        provider: {
          select: {
            id: true,
            name: true,
            profile_picture_url: true,
            is_verified: true,
            provider_rating: true,
            provider_review_count: true
          }
        },
        category: {
          select: {
            id: true,
            name: true,
            icon: true
          }
        },
        images: {
          where: { is_primary: true },
          take: 1
        }
      },
      orderBy: { created_at: 'asc' }
    });
    res.json(services);
  } catch (error: any) {
    logger.error(`Get Services Error: ${error.message}`);
    res.status(500).json({ message: 'Internal server error' });
  }
};

export const getServiceById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const service = await prisma.service.findUnique({
      where: { 
        id: parseInt(id),
        is_published: true,
        is_active: true
      },
      include: {
        provider: {
          select: {
            id: true,
            name: true,
            profile_picture_url: true,
            is_verified: true,
            trust_score: true,
            business_name: true,
            provider_rating: true,
            provider_review_count: true,
            provider_bio: true,
            business_phone: true
          }
        },
        category: {
          select: {
            id: true,
            name: true,
            icon: true
          }
        },
        images: {
          where: { is_primary: true },
          orderBy: { created_at: 'asc' }
        },
        availability: {
          orderBy: { day_of_week: 'asc' }
        },
        add_ons: {
          orderBy: { name: 'asc' }
        },
        pricing_tiers: {
          orderBy: { min_quantity: 'asc' }
        }
      }
    });

    if (!service) {
      return res.status(404).json({ message: 'Service not found' });
    }

    res.json(service);
  } catch (error: any) {
    logger.error(`Get Service By ID Error: ${error.message}`);
    res.status(500).json({ message: 'Internal server error' });
  }
};

export const createService = async (req: Request, res: Response) => {
  const { name, icon, description } = req.body;
  try {
    const service = await prisma.businessService.create({
      data: { name, icon, description, updated_at: new Date() }
    });
    res.status(201).json(service);
  } catch (error: any) {
    logger.error(`Create Service Error: ${error.message}`);
    res.status(400).json({ message: error.message });
  }
};

export const updateService = async (req: Request, res: Response) => {
  const { id } = req.params;
  const { name, icon, description, is_active } = req.body;
  try {
    const service = await prisma.businessService.update({
      where: { id: parseInt(id) },
      data: { name, icon, description, is_active }
    });
    res.json(service);
  } catch (error: any) {
    logger.error(`Update Service Error: ${error.message}`);
    res.status(400).json({ message: error.message });
  }
};

export const deleteService = async (req: Request, res: Response) => {
  const { id } = req.params;
  try {
    await prisma.businessService.update({
      where: { id: parseInt(id) },
      data: { is_active: false }
    });
    res.json({ message: 'Service deactivated successfully' });
  } catch (error: any) {
    logger.error(`Delete Service Error: ${error.message}`);
    res.status(400).json({ message: error.message });
  }
};
