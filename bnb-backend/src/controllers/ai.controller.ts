import { Request, Response } from 'express';
import { PrismaClient, AIFeatureType, AIFeatureStatus, FraudAlertType, FraudSeverity, FraudAlertStatus, PricingInsightType, PricingInsightStatus } from '@prisma/client';
import { AuthRequest } from '../middleware/auth.middleware';

const prisma = new PrismaClient();

// AI FEATURES ENDPOINTS

// Get all AI features
export const getAIFeatures = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user || (req.user.role !== 'super_admin' && req.user.role !== 'admin')) {
      return res.status(403).json({ error: 'Admin access required' });
    }

    const features = await prisma.aIFeature.findMany({
      orderBy: { created_at: 'desc' }
    });

    res.json(features);
  } catch (error) {
    console.error('Error fetching AI features:', error);
    res.status(500).json({ error: 'Failed to fetch AI features' });
  }
};

// Update AI feature status
export const updateAIFeatureStatus = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user || (req.user.role !== 'super_admin' && req.user.role !== 'admin')) {
      return res.status(403).json({ error: 'Admin access required' });
    }

    const { id } = req.params;
    const { status } = req.body;

    const feature = await prisma.aIFeature.update({
      where: { id: parseInt(id) },
      data: { 
        status: status as AIFeatureStatus,
        last_updated: new Date()
      }
    });

    res.json(feature);
  } catch (error) {
    console.error('Error updating AI feature:', error);
    res.status(500).json({ error: 'Failed to update AI feature' });
  }
};

// FRAUD ALERTS ENDPOINTS

// Get all fraud alerts
export const getFraudAlerts = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user || (req.user.role !== 'super_admin' && req.user.role !== 'admin')) {
      return res.status(403).json({ error: 'Admin access required' });
    }

    const { status, severity, page = 1, limit = 20 } = req.query;

    const where: any = {};
    if (status) where.status = status as FraudAlertStatus;
    if (severity) where.severity = severity as FraudSeverity;

    const skip = (parseInt(page as string) - 1) * parseInt(limit as string);

    const [alerts, total] = await Promise.all([
      prisma.fraudAlert.findMany({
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
      prisma.fraudAlert.count({ where })
    ]);

    res.json({
      alerts,
      pagination: {
        page: parseInt(page as string),
        limit: parseInt(limit as string),
        total,
        pages: Math.ceil(total / parseInt(limit as string))
      }
    });
  } catch (error) {
    console.error('Error fetching fraud alerts:', error);
    res.status(500).json({ error: 'Failed to fetch fraud alerts' });
  }
};

// Update fraud alert status
export const updateFraudAlertStatus = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user || (req.user.role !== 'super_admin' && req.user.role !== 'admin')) {
      return res.status(403).json({ error: 'Admin access required' });
    }

    const { id } = req.params;
    const { status } = req.body;

    const alert = await prisma.fraudAlert.update({
      where: { id: parseInt(id) },
      data: {
        status: status as FraudAlertStatus,
        resolved_by: req.user.id,
        resolved_at: (status === FraudAlertStatus.resolved || status === FraudAlertStatus.false_positive) 
          ? new Date() 
          : null,
        updated_at: new Date()
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true
          }
        }
      }
    });

    res.json(alert);
  } catch (error) {
    console.error('Error updating fraud alert:', error);
    res.status(500).json({ error: 'Failed to update fraud alert' });
  }
};

// Create fraud alert (system generated)
export const createFraudAlert = async (req: AuthRequest, res: Response) => {
  try {
    // This would typically be called by internal systems
    const {
      user_id,
      type,
      severity,
      title,
      description,
      confidence,
      metadata = {},
      actions = []
    } = req.body;

    const alert = await prisma.fraudAlert.create({
      data: {
        user_id: parseInt(user_id),
        type: type as FraudAlertType,
        severity: severity as FraudSeverity,
        title,
        description,
        confidence: parseFloat(confidence),
        metadata,
        actions,
        status: FraudAlertStatus.pending
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true
          }
        }
      }
    });

    res.status(201).json(alert);
  } catch (error) {
    console.error('Error creating fraud alert:', error);
    res.status(500).json({ error: 'Failed to create fraud alert' });
  }
};

// PRICING INSIGHTS ENDPOINTS

// Get all pricing insights
export const getPricingInsights = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user || (req.user.role !== 'super_admin' && req.user.role !== 'admin')) {
      return res.status(403).json({ error: 'Admin access required' });
    }

    const { status, property_id, page = 1, limit = 20 } = req.query;

    const where: any = {};
    if (status) where.status = status as PricingInsightStatus;
    if (property_id) where.property_id = parseInt(property_id as string);

    const skip = (parseInt(page as string) - 1) * parseInt(limit as string);

    const [insights, total] = await Promise.all([
      prisma.pricingInsight.findMany({
        where,
        include: {
          property: {
            select: {
              id: true,
              name: true,
              address: true,
              price_per_night: true,
              currency: true
            }
          },
          applier: {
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
      prisma.pricingInsight.count({ where })
    ]);

    res.json({
      insights,
      pagination: {
        page: parseInt(page as string),
        limit: parseInt(limit as string),
        total,
        pages: Math.ceil(total / parseInt(limit as string))
      }
    });
  } catch (error) {
    console.error('Error fetching pricing insights:', error);
    res.status(500).json({ error: 'Failed to fetch pricing insights' });
  }
};

// Apply pricing insight
export const applyPricingInsight = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user || (req.user.role !== 'super_admin' && req.user.role !== 'admin')) {
      return res.status(403).json({ error: 'Admin access required' });
    }

    const { id } = req.params;

    const insight = await prisma.pricingInsight.update({
      where: { id: parseInt(id) },
      data: {
        status: PricingInsightStatus.applied,
        applied_by: req.user.id,
        applied_at: new Date(),
        updated_at: new Date()
      },
      include: {
        property: {
          select: {
            id: true,
            name: true,
            price_per_night: true,
            currency: true
          }
        }
      }
    });

    // Optionally update the property price
    await prisma.room.update({
      where: { id: insight.property_id },
      data: {
        price_per_night: insight.suggested_price,
        updated_at: new Date()
      }
    });

    res.json(insight);
  } catch (error) {
    console.error('Error applying pricing insight:', error);
    res.status(500).json({ error: 'Failed to apply pricing insight' });
  }
};

// Reject pricing insight
export const rejectPricingInsight = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user || (req.user.role !== 'super_admin' && req.user.role !== 'admin')) {
      return res.status(403).json({ error: 'Admin access required' });
    }

    const { id } = req.params;

    const insight = await prisma.pricingInsight.update({
      where: { id: parseInt(id) },
      data: {
        status: PricingInsightStatus.rejected,
        applied_by: req.user.id,
        applied_at: new Date(),
        updated_at: new Date()
      },
      include: {
        property: {
          select: {
            id: true,
            name: true,
            price_per_night: true,
            currency: true
          }
        }
      }
    });

    res.json(insight);
  } catch (error) {
    console.error('Error rejecting pricing insight:', error);
    res.status(500).json({ error: 'Failed to reject pricing insight' });
  }
};

// Create pricing insight (system generated)
export const createPricingInsight = async (req: AuthRequest, res: Response) => {
  try {
    // This would typically be called by AI pricing algorithms
    const {
      property_id,
      type,
      current_price,
      suggested_price,
      potential_revenue,
      confidence,
      reasoning,
      timeframe,
      factors = []
    } = req.body;

    const insight = await prisma.pricingInsight.create({
      data: {
        property_id: parseInt(property_id),
        type: type as PricingInsightType,
        current_price: parseFloat(current_price),
        suggested_price: parseFloat(suggested_price),
        potential_revenue: parseFloat(potential_revenue),
        confidence: parseFloat(confidence),
        reasoning,
        timeframe,
        factors,
        status: PricingInsightStatus.pending
      },
      include: {
        property: {
          select: {
            id: true,
            name: true,
            price_per_night: true,
            currency: true
          }
        }
      }
    });

    res.status(201).json(insight);
  } catch (error) {
    console.error('Error creating pricing insight:', error);
    res.status(500).json({ error: 'Failed to create pricing insight' });
  }
};

// Get AI statistics
export const getAIStatistics = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user || (req.user.role !== 'super_admin' && req.user.role !== 'admin')) {
      return res.status(403).json({ error: 'Admin access required' });
    }

    const [
      totalFeatures,
      activeFeatures,
      totalAlerts,
      pendingAlerts,
      resolvedAlerts,
      totalInsights,
      pendingInsights,
      appliedInsights
    ] = await Promise.all([
      prisma.aIFeature.count(),
      prisma.aIFeature.count({ where: { status: AIFeatureStatus.active } }),
      prisma.fraudAlert.count(),
      prisma.fraudAlert.count({ where: { status: FraudAlertStatus.pending } }),
      prisma.fraudAlert.count({ where: { status: FraudAlertStatus.resolved } }),
      prisma.pricingInsight.count(),
      prisma.pricingInsight.count({ where: { status: PricingInsightStatus.pending } }),
      prisma.pricingInsight.count({ where: { status: PricingInsightStatus.applied } })
    ]);

    const statistics = {
      features: {
        total: totalFeatures,
        active: activeFeatures,
        inactive: totalFeatures - activeFeatures
      },
      fraud_alerts: {
        total: totalAlerts,
        pending: pendingAlerts,
        investigating: totalAlerts - pendingAlerts - resolvedAlerts,
        resolved: resolvedAlerts,
        false_positives: totalAlerts - pendingAlerts - resolvedAlerts
      },
      pricing_insights: {
        total: totalInsights,
        pending: pendingInsights,
        applied: appliedInsights,
        rejected: totalInsights - pendingInsights - appliedInsights
      }
    };

    res.json(statistics);
  } catch (error) {
    console.error('Error fetching AI statistics:', error);
    res.status(500).json({ error: 'Failed to fetch AI statistics' });
  }
};
