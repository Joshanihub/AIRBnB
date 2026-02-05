import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export const createTicket = async (req: Request, res: Response) => {
  try {
    const { subject, description, category, priority } = req.body;
    const userId = (req as any).user.id;

    const ticket = await prisma.supportTicket.create({
      data: {
        user_id: userId,
        subject,
        description,
        category,
        priority: priority || 'MEDIUM',
      },
    });

    // Logic for auto-escalation or Slack/Email notifications could go here
    res.status(201).json(ticket);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const getMyTickets = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.id;
    const tickets = await prisma.supportTicket.findMany({
      where: { user_id: userId },
      orderBy: { created_at: 'desc' },
      include: {
        messages: {
          take: 1,
          orderBy: { created_at: 'desc' }
        }
      }
    });
    res.json(tickets);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const addMessageToTicket = async (req: Request, res: Response) => {
  try {
    const { ticketId } = req.params;
    const { content } = req.body;
    const userId = (req as any).user.id;

    // Verify ownership
    const ticket = await prisma.supportTicket.findUnique({
      where: { id: parseInt(ticketId) }
    });

    if (!ticket || ticket.user_id !== userId) {
      return res.status(403).json({ error: "Unauthorized or ticket not found" });
    }

    const message = await prisma.ticketMessage.create({
      data: {
        ticket_id: parseInt(ticketId),
        sender_id: userId,
        content,
      },
    });

    // Re-open ticket if it was resolved/closed
    if (ticket.status === 'CLOSED' || ticket.status === 'RESOLVED') {
      await prisma.supportTicket.update({
        where: { id: parseInt(ticketId) },
        data: { status: 'OPEN' }
      });
    }

    res.status(201).json(message);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const getHelpArticles = async (req: Request, res: Response) => {
  try {
    const { search, category } = req.query;
    const articles = await prisma.helpArticle.findMany({
      where: {
        is_published: true,
        category: category as string || undefined,
        OR: search ? [
          { title: { contains: search as string, mode: 'insensitive' } },
          { content: { contains: search as string, mode: 'insensitive' } },
        ] : undefined,
      },
      orderBy: { view_count: 'desc' }
    });
    res.json(articles);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};
