import { Request, Response } from 'express';
import prisma from '../config/db';
import logger from '../utils/logger';

export const getAddOns = async (req: Request, res: Response) => {
    try {
        const addons = await prisma.addOn.findMany();
        res.json(addons);
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};

export const purchaseAddOn = async (req: Request, res: Response) => {
    const userId = (req as any).user.id;
    const { addonCode, roomId } = req.body;

    try {
        const addon = await prisma.addOn.findUnique({ where: { code: addonCode } });
        if (!addon) return res.status(404).json({ message: "Add-on not found" });

        // Logic: Create UserAddOn record
        const expiresAt = new Date();
        if (addon.interval === 'monthly') expiresAt.setMonth(expiresAt.getMonth() + 1);
        else if (addon.interval === 'weekly') expiresAt.setDate(expiresAt.getDate() + 7);
        else if (addon.interval === 'once' || addon.interval === 'per_booking') {
            // Once/Per-booking logic
        }

        const userAddon = await prisma.userAddOn.upsert({
            where: { user_id_addon_id: { user_id: userId, addon_id: addon.id } },
            update: { status: 'active', expires_at: expiresAt },
            create: { user_id: userId, addon_id: addon.id, status: 'active', expires_at: expiresAt }
        });

        // 🚀 FEATURE SPECIFIC LOGIC
        if (addonCode === 'SPOTLIGHT_BOOST' && roomId) {
            await prisma.room.update({
                where: { id: parseInt(roomId) },
                data: { is_spotlight: true, spotlight_expires_at: expiresAt }
            });
        }

        // Security Audit
        await prisma.auditLog.create({
            data: {
                user_id: userId,
                action: 'PURCHASE_ADDON',
                entity: 'addon',
                entity_id: addon.id,
                new_values: { addonCode, roomId }
            }
        });

        res.json({ message: `${addon.name} activated successfully.`, userAddon });
    } catch (error: any) {
        logger.error(`Add-on Purchase Error: ${error.message}`);
        res.status(500).json({ message: error.message });
    }
};

export const addTeamMember = async (req: Request, res: Response) => {
    const ownerId = (req as any).user.id;
    const { email } = req.body;

    try {
        // Check if user has Team Expansion addon
        const addon = await prisma.addOn.findUnique({ where: { code: 'TEAM_EXPANSION' } });
        const hasAddon = await prisma.userAddOn.findFirst({
            where: { user_id: ownerId, addon_id: addon?.id, status: 'active' }
        });

        if (!hasAddon) {
            return res.status(403).json({ message: "Team Expansion add-on required." });
        }

        const member = await prisma.user.findUnique({ where: { email } });
        if (!member) return res.status(404).json({ message: "User to add not found." });

        await prisma.user.update({
            where: { id: member.id },
            data: { team_owner_id: ownerId, role: 'admin' } // Give them admin powers restricted to owner's assets
        });

        res.json({ message: `${member.name} added to your team.` });
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};
