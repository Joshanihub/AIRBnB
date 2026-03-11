import { Request, Response } from 'express';
import logger from '../utils/logger.js';
import prisma from '../config/db.js';

const HELP_CENTER_ARTICLES = [
  { id: 'safety-emergency', title: 'Emergency Safety Steps', category: 'safety', content: 'If you are in immediate danger, contact local emergency services first, then report the incident in-app.' },
  { id: 'refund-policy', title: 'Cancellation and Refund Timeline', category: 'booking', content: 'Refund timing depends on booking policy and payment status. Open your booking details to see policy and deadlines.' },
  { id: 'host-payouts', title: 'Host Payout Schedule', category: 'hosting', content: 'Payouts are released after check-in based on provider settlement windows.' },
  { id: 'account-access', title: 'Recover Account Access', category: 'tech', content: 'Use forgot-password or support verification if your account is locked.' }
];

export const createTicket = async (req: Request, res: Response) => {
  try {
    const { subject, message, category } = req.body;
    const userId = (req as any).user.id;

    if (!message || String(message).trim().length < 10) {
      return res.status(400).json({
        success: false,
        error: 'Message must be at least 10 characters long'
      });
    }

    const ticket = await prisma.securityTicket.create({
      data: {
        user_id: userId,
        message: `[${String(category || 'general').toUpperCase()}] ${String(subject || 'Support request')}\n\n${String(message).trim()}`,
        status: 'open'
      }
    });

    await prisma.auditLog.create({
      data: {
        user_id: userId,
        action: 'SUPPORT_TICKET_CREATED',
        entity: 'SUPPORT_TICKET',
        entity_id: ticket.id,
        new_values: { category, subject }
      }
    });

    logger.info(`Support ticket created by user ${userId}: ${subject || 'Support request'}`);

    res.status(201).json({
      success: true,
      message: 'Support ticket created successfully',
      ticket
    });
  } catch (error: any) {
    logger.error(`Create ticket error: ${error.message}`);
    res.status(500).json({
      success: false,
      error: 'Failed to create ticket',
      message: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};

export const getMyTickets = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.id;

    const tickets = await prisma.securityTicket.findMany({
      where: { user_id: userId },
      orderBy: { created_at: 'desc' },
      take: 50
    });

    res.json({
      success: true,
      tickets
    });
  } catch (error: any) {
    logger.error(`Get my tickets error: ${error.message}`);
    res.status(500).json({
      success: false,
      error: 'Failed to get tickets',
      message: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};

export const reportSafetyIssue = async (req: Request, res: Response) => {
  try {
    const { description, location, severity } = req.body;
    const userId = (req as any).user.id;

    if (!description || String(description).trim().length < 10) {
      return res.status(400).json({
        success: false,
        error: 'Description must be at least 10 characters long'
      });
    }

    const report = await prisma.securityTicket.create({
      data: {
        user_id: userId,
        message: `[SAFETY:${String(severity || 'medium').toUpperCase()}] ${String(location || 'Unknown location')}\n\n${String(description).trim()}`,
        status: 'under_review'
      }
    });

    await prisma.auditLog.create({
      data: {
        user_id: userId,
        action: 'SAFETY_REPORT_CREATED',
        entity: 'SAFETY_REPORT',
        entity_id: report.id,
        new_values: { location, severity }
      }
    });

    res.status(201).json({
      success: true,
      message: 'Safety issue reported successfully',
      report
    });
  } catch (error: any) {
    logger.error(`Report safety issue error: ${error.message}`);
    res.status(500).json({
      success: false,
      error: 'Failed to report safety issue',
      message: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};

export const createDispute = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.id;
    const { booking_id, type, description, evidence_url } = req.body;

    if (!type || !description || String(description).trim().length < 10) {
      return res.status(400).json({ error: 'Dispute type and description (min 10 chars) are required.' });
    }

    const msg = `[DISPUTE:${String(type).toUpperCase()}]${booking_id ? ` booking:${booking_id}` : ''}${evidence_url ? ` evidence:${evidence_url}` : ''}\n\n${String(description).trim()}`;

    const dispute = await prisma.securityTicket.create({
      data: { user_id: userId, message: msg, status: 'open' }
    });

    await prisma.auditLog.create({
      data: { user_id: userId, action: 'DISPUTE_CREATED', entity: 'DISPUTE', entity_id: dispute.id, new_values: { type, booking_id } }
    });

    res.status(201).json({ success: true, dispute: parseDisputeTicket(dispute) });
  } catch (error: any) {
    logger.error(`Create dispute error: ${error.message}`);
    res.status(500).json({ error: 'Failed to create dispute' });
  }
};

export const getMyDisputes = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.id;
    const tickets = await prisma.securityTicket.findMany({
      where: { user_id: userId, message: { startsWith: '[DISPUTE:' } },
      orderBy: { created_at: 'desc' },
      take: 50
    });

    // Enrich with booking data
    const parsed = await Promise.all(tickets.map(async (t) => {
      const pd = parseDisputeTicket(t);
      if (pd.booking_id) {
        try {
          const booking = await prisma.booking.findUnique({
            where: { id: pd.booking_id },
            include: { Room: { select: { id: true, name: true } } }
          });
          if (booking) {
            pd.booking = {
              id: booking.id,
              check_in: booking.check_in.toISOString(),
              check_out: booking.check_out.toISOString(),
              room: booking.Room ? { name: booking.Room.name } : undefined
            };
          }
        } catch {}
      }
      return pd;
    }));

    res.json({ success: true, disputes: parsed });
  } catch (error: any) {
    res.status(500).json({ error: 'Failed to fetch disputes' });
  }
};

function parseDisputeTicket(ticket: any) {
  const msgLine = ticket.message || '';
  const headerMatch = msgLine.match(/^\[DISPUTE:([^\]]+)\](?: booking:(\d+))?(?: evidence:([^\s]+))?/);
  const type = headerMatch ? headerMatch[1].toLowerCase() : 'other';
  const booking_id = headerMatch?.[2] ? parseInt(headerMatch[2]) : undefined;
  const evidence_url = headerMatch?.[3];
  const description = msgLine.replace(/^\[DISPUTE:[^\]]+\][^\n]*\n\n?/, '');
  return {
    id: ticket.id,
    type,
    booking_id,
    evidence_url,
    description,
    status: ticket.status,
    created_at: ticket.created_at,
    booking: undefined as any
  };
}

export const searchHelpCenter = async (req: Request, res: Response) => {
  try {
    const q = String(req.query.q || '').trim().toLowerCase();
    const category = String(req.query.category || '').trim().toLowerCase();

    const results = HELP_CENTER_ARTICLES.filter((article) => {
      const categoryMatch = !category || article.category.toLowerCase() === category;
      const queryMatch =
        !q ||
        article.title.toLowerCase().includes(q) ||
        article.content.toLowerCase().includes(q) ||
        article.category.toLowerCase().includes(q);
      return categoryMatch && queryMatch;
    });

    res.json({
      success: true,
      results,
      total: results.length
    });
  } catch (error: any) {
    logger.error(`Search help center error: ${error.message}`);
    res.status(500).json({
      success: false,
      error: 'Failed to search help center',
      message: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};
