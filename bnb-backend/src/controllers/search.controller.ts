import { Request, Response } from 'express';
import { OptionalAuthRequest } from '../middleware/optional-auth.middleware.js';
import prisma from '../config/db.js';
import logger from '../utils/logger.js';
import { SubscriptionService } from '../services/subscription.service.js';

export const searchRooms = async (req: OptionalAuthRequest, res: Response) => {
    const {
        q,
        minPrice,
        maxPrice,
        capacity,
        bedrooms,
        beds,
        baths,
        checkIn,
        checkOut,
        amenities,
        outcomes,
        experience_tags,
        category = 'stay', // Default to stay, can be experience, service, etc.
        city,
        country,
        currency = 'USD'
    } = req.query;

    const userId = req.user?.id;

    try {
        // Gated Feature Check: Outcome-based advanced filters
        const outcomeList = outcomes ? String(outcomes).split(',') : [];
        if (outcomeList.length > 0 && userId) {
            const hasAdvancedFilters = await SubscriptionService.checkFeatureAccess(userId, 'ADVANCED_FILTERS');
            if (!hasAdvancedFilters) {
                logger.info(`User ${userId} using advanced filters without proper plan`);
            }
        }

        const tagList = experience_tags ? String(experience_tags).split(',') : [];
        const amenityList = amenities ? String(amenities).split(',') : [];

        // Build the base search filter
        const where: any = {
            is_published: true,
            is_active: true,
            status: 'PUBLISHED',
            category: String(category),
            AND: []
        };

        // Text Search (Name, Address, Description)
        if (q) {
            where.AND.push({
                OR: [
                    { name: { contains: String(q), mode: 'insensitive' } },
                    { address: { contains: String(q), mode: 'insensitive' } },
                    { description: { contains: String(q), mode: 'insensitive' } },
                ]
            });
        }

        // Location Filters
        if (city) where.AND.push({ address: { contains: String(city), mode: 'insensitive' } });
        if (country) where.AND.push({ address: { contains: String(country), mode: 'insensitive' } });

        // Price Range
        if (minPrice) where.AND.push({ price_per_night: { gte: parseInt(String(minPrice)) } });
        if (maxPrice) where.AND.push({ price_per_night: { lte: parseInt(String(maxPrice)) } });

        // Capacity & Rooms
        if (capacity) where.AND.push({ capacity: { gte: parseInt(String(capacity)) } });
        if (bedrooms) where.AND.push({ bedrooms: { gte: parseInt(String(bedrooms)) } });
        if (beds) where.AND.push({ beds: { gte: parseInt(String(beds)) } });
        if (baths) where.AND.push({ baths: { gte: parseInt(String(baths)) } });

        // Experience Tags
        if (tagList.length > 0) {
            where.AND.push({ experience_tags: { hasSome: tagList } });
        }

        // Amenities Check (Assuming JSON amenities field stores key-value pairs)
        if (amenityList.length > 0) {
            amenityList.forEach(amenity => {
                where.AND.push({
                    amenities: {
                        path: [amenity],
                        equals: true
                    }
                });
            });
        }

        // 📅 AVAILABILITY CHECK: Filter out rooms with bookings or blocks in the requested range
        if (checkIn && checkOut) {
            const start = new Date(String(checkIn));
            const end = new Date(String(checkOut));

            where.AND.push({
                NOT: {
                    OR: [
                        {
                            Booking: {
                                some: {
                                    status: { in: ['confirmed', 'pending', 'checked_in'] },
                                    AND: [
                                        { check_in: { lt: end } },
                                        { check_out: { gt: start } }
                                    ]
                                }
                            }
                        },
                        {
                            Availability: {
                                some: {
                                    status: { not: 'available' },
                                    date: { gte: start, lte: end }
                                }
                            }
                        }
                    ]
                }
            });
        }

        const rooms = await prisma.room.findMany({
            where,
            include: {
                Review: {
                    include: { users: { select: { id: true, name: true, profile_picture_url: true, trust_score: true } } }
                },
                users: {
                    select: {
                        id: true,
                        name: true,
                        is_superhost: true,
                        trust_score: true,
                        is_verified: true,
                        profile_picture_url: true
                    }
                },
                RoomImage: {
                    where: { is_primary: true },
                    take: 1
                }
            },
            orderBy: [
                { is_spotlight: 'desc' },
                { avg_rating: 'desc' },
                { created_at: 'desc' }
            ]
        });

        // Post-processing for Outcome Matching & Scoring
        const processedRooms = rooms.map((room: any) => {
            let outcomeMatchScore = 0;
            if (outcomeList.length > 0 && room.outcomes) {
                const roomOutcomes = room.outcomes as Record<string, number>;
                outcomeList.forEach(outcome => {
                    outcomeMatchScore += roomOutcomes[outcome] || 0;
                });
            }

            return {
                ...room,
                avg_rating: room.avg_rating ? parseFloat(room.avg_rating.toString()) : 0,
                isGuestFavorite: (room.avg_rating || 0) >= 4.8 && room.review_count >= 5,
                outcomeMatchScore,
                trustFactor: {
                    hostScore: room.users.trust_score,
                    hostVerified: room.users.is_verified,
                    listingScore: (room.avg_rating || 0) * 20
                },
                premiumMeta: {
                    hasSmartIntelligence: true,
                    matchPrecision: outcomeList.length > 0 ? (outcomeMatchScore > 50 ? "High" : "Medium") : "N/A"
                }
            };
        });

        // Re-sort if outcomes are specified
        if (outcomeList.length > 0) {
            processedRooms.sort((a, b) => {
                if (a.is_spotlight === b.is_spotlight) {
                    return b.outcomeMatchScore - a.outcomeMatchScore;
                }
                return a.is_spotlight ? -1 : 1;
            });
        }

        res.json({
            data: processedRooms,
            total: processedRooms.length,
            params: {
                checkIn,
                checkOut,
                category,
                outcomeList
            }
        });
    } catch (error: any) {
        logger.error('Search rooms error: ' + error.message);
        res.status(500).json({ message: error.message });
    }
};

export const getOutcomeCategories = async (req: Request, res: Response) => {
    try {
        const categories = await prisma.outcomeCategory.findMany({
            where: { is_active: true },
            orderBy: { created_at: 'asc' }
        });

        res.json(categories);
    } catch (error: any) {
        logger.error('Get outcome categories error: ' + error.message);
        res.status(500).json({ message: error.message });
    }
};

export const getSearchCategories = async (req: Request, res: Response) => {
    try {
        // Experience categories from unique room tags
        const tags = await prisma.room.findMany({
            where: { is_published: true, is_active: true },
            select: { experience_tags: true }
        });

        const uniqueTags = [...new Set(tags.flatMap(t => t.experience_tags))];

        const categories = uniqueTags.map((tag, index) => ({
            id: index + 1,
            name: tag,
            label: tag,
            icon: '🎯'
        }));

        res.json({ data: categories });
    } catch (error: any) {
        logger.error('Get search categories error: ' + error.message);
        res.status(500).json({ message: error.message });
    }
};
