import { Request, Response } from 'express';
import prisma from '../config/db.js';
import logger from '../utils/logger.js';

export const getOutcomeCategories = async (req: Request, res: Response) => {
  try {
    const categories = await prisma.outcomeCategory.findMany({
      where: { is_active: true },
      orderBy: { created_at: 'asc' }
    });
    res.json(categories);
  } catch (error: any) {
    logger.error(`Get Outcome Categories Error: ${error.message}`);
    res.status(500).json({ message: 'Internal server error' });
  }
};

export const createOutcomeCategory = async (req: Request, res: Response) => {
  const { name, label, icon, is_premium } = req.body;
  try {
    const category = await prisma.outcomeCategory.create({
      data: { name, label, icon, is_premium: is_premium || false, updated_at: new Date() }
    });
    res.status(201).json(category);
  } catch (error: any) {
    logger.error(`Create Outcome Category Error: ${error.message}`);
    res.status(400).json({ message: error.message });
  }
};

export const updateOutcomeCategory = async (req: Request, res: Response) => {
  const { id } = req.params;
  const { name, label, icon, is_premium, is_active } = req.body;
  try {
    const category = await prisma.outcomeCategory.update({
      where: { id: parseInt(id) },
      data: { name, label, icon, is_premium, is_active }
    });
    res.json(category);
  } catch (error: any) {
    logger.error(`Update Outcome Category Error: ${error.message}`);
    res.status(400).json({ message: error.message });
  }
};

export const deleteOutcomeCategory = async (req: Request, res: Response) => {
  const { id } = req.params;
  try {
    await prisma.outcomeCategory.update({
      where: { id: parseInt(id) },
      data: { is_active: false }
    });
    res.json({ message: 'Category deactivated successfully' });
  } catch (error: any) {
    logger.error(`Delete Outcome Category Error: ${error.message}`);
    res.status(400).json({ message: error.message });
  }
};
