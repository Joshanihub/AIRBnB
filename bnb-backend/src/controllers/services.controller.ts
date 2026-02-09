import { Request, Response } from 'express';
import prisma from '../config/db.js';
import logger from '../utils/logger.js';

export const getServices = async (req: Request, res: Response) => {
  try {
    const services = await prisma.businessService.findMany({
      where: { is_active: true },
      orderBy: { created_at: 'asc' }
    });
    res.json(services);
  } catch (error: any) {
    logger.error(`Get Services Error: ${error.message}`);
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
