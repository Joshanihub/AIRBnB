import { Request, Response } from 'express';
import prisma from '../config/db.js';
import logger from '../utils/logger.js';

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

        const expiresAt = new Date();
        if (addon.interval === 'monthly') expiresAt.setMonth(expiresAt.getMonth() + 1);
        else if (addon.interval === 'weekly') expiresAt.setDate(expiresAt.getDate() + 7);

        const userAddon = await prisma.userAddOn.upsert({
            where: { user_id_addon_id: { user_id: userId, addon_id: addon.id } },
            update: { status: 'active', expires_at: expiresAt },
            create: { user_id: userId, addon_id: addon.id, status: 'active', expires_at: expiresAt }
        });

        // 🚀 SPOTLIGHT BOOST LOGIC
        if (addonCode === 'SPOTLIGHT_BOOST' && roomId) {
            await prisma.room.update({
                where: { id: parseInt(roomId) },
                data: { is_spotlight: true, spotlight_expires_at: expiresAt }
            });
        }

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

export const getTeam = async (req: Request, res: Response) => {
    const ownerId = (req as any).user.id;
    try {
        const team = await prisma.user.findMany({
            where: { team_owner_id: ownerId },
            select: {
                id: true,
                name: true,
                email: true,
                phone: true,
                role: true,
                lastLoginAt: true,
                createdAt: true
            }
        });
        res.json(team);
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};

export const addTeamMember = async (req: Request, res: Response) => {
    const ownerId = (req as any).user.id;
    const { email } = req.body;

    try {
        const addon = await prisma.addOn.findUnique({ where: { code: 'TEAM_EXPANSION' } });
        const activeAddon = await prisma.userAddOn.findFirst({
            where: {
                user_id: ownerId,
                addon_id: addon?.id,
                status: 'active',
                OR: [
                    { expires_at: { gte: new Date() } },
                    { expires_at: null }
                ]
            }
        });

        if (!activeAddon) {
            return res.status(403).json({ message: "Team Expansion add-on required." });
        }

        const currentTeamCount = await prisma.user.count({ where: { team_owner_id: ownerId } });
        if (currentTeamCount >= 10) {
            return res.status(400).json({ message: "Maximum team limit (10 members) reached." });
        }

        const member = await prisma.user.findUnique({ where: { email } });
        if (!member) return res.status(404).json({ message: "User account not found. Member must have a pre-existing profile." });

        await prisma.user.update({
            where: { id: member.id },
            data: { team_owner_id: ownerId, role: 'host' as any }
        });

        res.json({ message: `${member.name} added to your team successfully.` });
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};
