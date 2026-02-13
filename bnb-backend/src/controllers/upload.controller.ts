import { Request, Response } from 'express';
import { AuthenticatedRequest } from '../middleware/rbac.middleware.js';
import logger from '../utils/logger.js';
import storageService from '../services/storage.service.js';
import { ModerationService } from '../services/moderation.service.js';
import prisma from '../config/db.js';

const moderationService = new ModerationService();

export const uploadMedia = async (req: AuthenticatedRequest, res: Response) => {
    try {
        const { ownerId, ownerType } = req.body; // ownerType: 'host', 'property', 'user'
        const files = (req as any).files;

        if (!files || files.length === 0) {
            return res.status(400).json({ message: "No files uploaded" });
        }

        if (!ownerId || !ownerType) {
            return res.status(400).json({ message: "ownerId and ownerType are required" });
        }

        const uploadResults: any[] = [];
        const entityType = ownerType === 'property' ? 'property' : ownerType === 'host' ? 'host' : 'user';
        const entityIdNum = parseInt(ownerId);

        for (const file of files) {
            // 1. Upload to storage (Local or S3)
            const url = await storageService.upload(
                { buffer: file.buffer, name: file.originalname, mimetype: file.mimetype },
                ownerType === 'property' ? `properties/${ownerId}` : `profiles/${ownerId}`
            );

            // 2. Create Media record in DB
            const media = await prisma.media.create({
                data: {
                    entity_type: entityType,
                    entity_id: entityIdNum,
                    url,
                    type: 'IMAGE',
                    file_size: file.size,
                    moderation_status: 'pending'
                }
            });

            // 3. Trigger asynchronous moderation
            // In a production environment, this would be a background job (e.g., via BullMQ)
            moderationService.processUploadedImage(media.id, req.user!.id)
                .catch(err => logger.error(`Moderation background error for media ${media.id}:`, err));

            uploadResults.push({
                id: media.id,
                url,
                status: 'pending'
            });
        }

        res.status(201).json({
            message: "Upload successful. Media is being processed.",
            results: uploadResults
        });
    } catch (error: any) {
        logger.error(`Upload Controller Error: ${error.message}`);
        res.status(500).json({ message: "Internal server error during upload" });
    }
};

export const getMyMedia = async (req: AuthenticatedRequest, res: Response) => {
    const userId = req.user!.id;
    try {
        const media = await prisma.media.findMany({
            where: {
                OR: [
                    { entity_type: 'user', entity_id: userId },
                    { entity_type: 'host', entity_id: userId },
                    {
                        entity_type: 'property',
                        entity_id: {
                            in: (await prisma.room.findMany({
                                where: { owner_id: userId },
                                select: { id: true }
                            })).map(r => r.id)
                        }
                    }
                ]
            },
            orderBy: { created_at: 'desc' }
        });
        res.json(media);
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};
