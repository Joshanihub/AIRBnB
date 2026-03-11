import { Request, Response } from 'express';
import { PrismaClient, DisputeType, DisputeStatus } from '@prisma/client';
import { AuthRequest } from '../middleware/auth.middleware';

const prisma = new PrismaClient();

// Get all disputes for a user
export const getUserDisputes = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    const disputes = await prisma.dispute.findMany({
      where: { user_id: req.user.id },
      include: {
        booking: {
          include: {
            room: {
              select: {
                id: true,
                name: true
              }
            }
          }
        },
        resolver: {
          select: {
            id: true,
            name: true
          }
        }
      },
      orderBy: { created_at: 'desc' }
    });

    const transformedDisputes = disputes.map(dispute => ({
      id: dispute.id,
      booking_id: dispute.booking_id,
      type: dispute.type,
      description: dispute.description,
      evidence_url: dispute.evidence_url,
      status: dispute.status,
      admin_notes: dispute.admin_notes,
      resolution: dispute.resolution,
      resolved_by: dispute.resolved_by,
      resolved_at: dispute.resolved_at,
      created_at: dispute.created_at,
      updated_at: dispute.updated_at,
      booking: dispute.booking ? {
        id: dispute.booking.id,
        room: dispute.booking.room,
        check_in: dispute.booking.check_in,
        check_out: dispute.booking.check_out
      } : null,
      resolver: dispute.resolver
    }));

    res.json({ disputes: transformedDisputes });
  } catch (error) {
    console.error('Error fetching user disputes:', error);
    res.status(500).json({ error: 'Failed to fetch disputes' });
  }
};

// Get all disputes (admin only)
export const getAllDisputes = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user || (req.user.role !== 'super_admin' && req.user.role !== 'admin')) {
      return res.status(403).json({ error: 'Admin access required' });
    }

    const { status, type, page = 1, limit = 20 } = req.query;

    const where: any = {};
    if (status) where.status = status as DisputeStatus;
    if (type) where.type = type as DisputeType;

    const skip = (parseInt(page as string) - 1) * parseInt(limit as string);

    const [disputes, total] = await Promise.all([
      prisma.dispute.findMany({
        where,
        include: {
          user: {
            select: {
              id: true,
              name: true,
              email: true,
              profile_picture_url: true
            }
          },
          booking: {
            include: {
              room: {
                select: {
                  id: true,
                  name: true
                }
              }
            }
          },
          resolver: {
            select: {
              id: true,
              name: true
            }
          }
        },
        orderBy: { created_at: 'desc' },
        skip,
        take: parseInt(limit as string)
      }),
      prisma.dispute.count({ where })
    ]);

    res.json({
      disputes,
      pagination: {
        page: parseInt(page as string),
        limit: parseInt(limit as string),
        total,
        pages: Math.ceil(total / parseInt(limit as string))
      }
    });
  } catch (error) {
    console.error('Error fetching all disputes:', error);
    res.status(500).json({ error: 'Failed to fetch disputes' });
  }
};

// Create new dispute
export const createDispute = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    const {
      booking_id,
      type,
      description,
      evidence_url
    } = req.body;

    if (!type || !description) {
      return res.status(400).json({ error: 'Dispute type and description are required' });
    }

    if (description.length < 20) {
      return res.status(400).json({ error: 'Description must be at least 20 characters long' });
    }

    // Validate booking belongs to user if provided
    if (booking_id) {
      const booking = await prisma.booking.findUnique({
        where: { id: parseInt(booking_id) }
      });

      if (!booking || booking.user_id !== req.user.id) {
        return res.status(404).json({ error: 'Booking not found or access denied' });
      }
    }

    const dispute = await prisma.dispute.create({
      data: {
        booking_id: booking_id ? parseInt(booking_id) : null,
        user_id: req.user.id,
        type: type as DisputeType,
        description: description.trim(),
        evidence_url: evidence_url?.trim() || null,
        status: DisputeStatus.open
      },
      include: {
        booking: {
          include: {
            room: {
              select: {
                id: true,
                name: true
              }
            }
          }
        }
      }
    });

    res.status(201).json(dispute);
  } catch (error) {
    console.error('Error creating dispute:', error);
    res.status(500).json({ error: 'Failed to create dispute' });
  }
};

// Update dispute status (admin only)
export const updateDisputeStatus = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user || (req.user.role !== 'super_admin' && req.user.role !== 'admin')) {
      return res.status(403).json({ error: 'Admin access required' });
    }

    const { id } = req.params;
    const { status, admin_notes, resolution } = req.body;

    const dispute = await prisma.dispute.findUnique({
      where: { id: parseInt(id) }
    });

    if (!dispute) {
      return res.status(404).json({ error: 'Dispute not found' });
    }

    const updatedDispute = await prisma.dispute.update({
      where: { id: parseInt(id) },
      data: {
        status: status as DisputeStatus,
        admin_notes: admin_notes?.trim(),
        resolution: resolution?.trim(),
        resolved_by: req.user.id,
        resolved_at: (status === DisputeStatus.resolved || status === DisputeStatus.closed) 
          ? new Date() 
          : null
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true
          }
        },
        booking: {
          include: {
            room: {
              select: {
                id: true,
                name: true
              }
            }
          }
        }
      }
    });

    res.json(updatedDispute);
  } catch (error) {
    console.error('Error updating dispute:', error);
    res.status(500).json({ error: 'Failed to update dispute' });
  }
};

// Get dispute by ID
export const getDisputeById = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    const { id } = req.params;
    const dispute = await prisma.dispute.findUnique({
      where: { id: parseInt(id) },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            profile_picture_url: true
          }
        },
        booking: {
          include: {
            room: {
              select: {
                id: true,
                name: true,
                images: true
              }
            }
          }
        },
        resolver: {
          select: {
            id: true,
            name: true
          }
        }
      }
    });

    if (!dispute) {
      return res.status(404).json({ error: 'Dispute not found' });
    }

    // Check if user owns the dispute or is admin
    if (dispute.user_id !== req.user.id && 
        req.user.role !== 'super_admin' && 
        req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Access denied' });
    }

    res.json(dispute);
  } catch (error) {
    console.error('Error fetching dispute:', error);
    res.status(500).json({ error: 'Failed to fetch dispute' });
  }
};

// Get dispute types
export const getDisputeTypes = async (req: Request, res: Response) => {
  try {
    const disputeTypes = Object.values(DisputeType).map(type => ({
      value: type,
      label: type.charAt(0).toUpperCase() + type.slice(1).replace('_', ' ')
    }));

    res.json(disputeTypes);
  } catch (error) {
    console.error('Error fetching dispute types:', error);
    res.status(500).json({ error: 'Failed to fetch dispute types' });
  }
};

// Get dispute statistics (admin only)
export const getDisputeStatistics = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user || (req.user.role !== 'super_admin' && req.user.role !== 'admin')) {
      return res.status(403).json({ error: 'Admin access required' });
    }

    const [
      totalDisputes,
      openDisputes,
      underReviewDisputes,
      resolvedDisputes,
      disputesByType
    ] = await Promise.all([
      prisma.dispute.count(),
      prisma.dispute.count({ where: { status: DisputeStatus.open } }),
      prisma.dispute.count({ where: { status: DisputeStatus.under_review } }),
      prisma.dispute.count({ where: { status: DisputeStatus.resolved } }),
      prisma.dispute.groupBy({
        by: ['type'],
        _count: { type: true }
      })
    ]);

    const statistics = {
      total: totalDisputes,
      open: openDisputes,
      under_review: underReviewDisputes,
      resolved: resolvedDisputes,
      closed: totalDisputes - openDisputes - underReviewDisputes - resolvedDisputes,
      by_type: disputesByType.map(item => ({
        type: item.type,
        count: item._count.type,
        label: item.type.charAt(0).toUpperCase() + item.type.slice(1).replace('_', ' ')
      }))
    };

    res.json(statistics);
  } catch (error) {
    console.error('Error fetching dispute statistics:', error);
    res.status(500).json({ error: 'Failed to fetch dispute statistics' });
  }
};
