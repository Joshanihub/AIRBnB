/**
 * Hotel & Room Service Routes
 * Handles: Room Types, Room Service Orders, Room Menu, Minibar, Housekeeping
 */
import { Router, Request, Response } from 'express';
import { authenticate, requireRole } from '../middleware/auth.middleware.js';
import prisma from '../config/db.js';
import logger from '../utils/logger.js';
import { Role } from '@prisma/client';

const router = Router();

const ok  = (res: Response, data: any, msg?: string) => res.json({ success: true, ...(msg ? { message: msg } : {}), data });
const err = (res: Response, msg: string, code = 500) => res.status(code).json({ success: false, error: msg });

// ─────────────────────────────────────────────────────────────────────────────
// ROOM TYPES (Hotel model)
// ─────────────────────────────────────────────────────────────────────────────

/** GET /api/v1/hotel/properties/:propertyId/room-types */
router.get('/properties/:propertyId/room-types', async (req: Request, res: Response) => {
  try {
    const types = await prisma.roomType.findMany({
      where: { room_id: Number(req.params.propertyId), is_active: true },
      orderBy: { price_per_night: 'asc' },
    });
    ok(res, types);
  } catch (e) { logger.error('Get room types failed', e); err(res, 'Failed to fetch room types'); }
});

/** POST /api/v1/hotel/properties/:propertyId/room-types — HOST only */
router.post('/properties/:propertyId/room-types', authenticate, requireRole([Role.HOST, Role.SUPER_ADMIN, Role.ADMIN]), async (req: any, res: Response) => {
  try {
    const { name, description, price_per_night, capacity, quantity, amenities, images } = req.body;
    const type = await prisma.roomType.create({
      data: {
        room_id: Number(req.params.propertyId),
        name,
        description,
        price_per_night: Number(price_per_night),
        capacity: Number(capacity) || 2,
        quantity: Number(quantity) || 1,
        amenities: amenities || [],
        images: images || [],
      },
    });
    res.status(201).json({ success: true, data: type });
  } catch (e) { logger.error('Create room type failed', e); err(res, 'Failed to create room type'); }
});

/** PUT /api/v1/hotel/room-types/:id — HOST only */
router.put('/room-types/:id', authenticate, requireRole([Role.HOST, Role.SUPER_ADMIN, Role.ADMIN]), async (req: any, res: Response) => {
  try {
    const { name, description, price_per_night, capacity, quantity, amenities, images, is_active } = req.body;
    const type = await prisma.roomType.update({
      where: { id: Number(req.params.id) },
      data: { name, description, price_per_night: price_per_night ? Number(price_per_night) : undefined,
              capacity: capacity ? Number(capacity) : undefined,
              quantity: quantity ? Number(quantity) : undefined,
              amenities, images, is_active, updated_at: new Date() },
    });
    ok(res, type, 'Room type updated');
  } catch (e) { logger.error('Update room type failed', e); err(res, 'Failed to update room type'); }
});

/** DELETE /api/v1/hotel/room-types/:id — HOST only */
router.delete('/room-types/:id', authenticate, requireRole([Role.HOST, Role.SUPER_ADMIN, Role.ADMIN]), async (_req: any, res: Response) => {
  try {
    await prisma.roomType.update({ where: { id: Number(_req.params.id) }, data: { is_active: false, updated_at: new Date() } });
    ok(res, {}, 'Room type deactivated');
  } catch (e) { logger.error('Delete room type failed', e); err(res, 'Failed to delete room type'); }
});

// ─────────────────────────────────────────────────────────────────────────────
// ROOM SERVICE MENU
// ─────────────────────────────────────────────────────────────────────────────

/** GET /api/v1/hotel/properties/:propertyId/menu */
router.get('/properties/:propertyId/menu', async (req: Request, res: Response) => {
  try {
    const items = await prisma.roomMenuItem.findMany({
      where: { room_id: Number(req.params.propertyId), is_available: true },
      orderBy: [{ category: 'asc' }, { name: 'asc' }],
    });
    ok(res, items);
  } catch (e) { logger.error('Get menu failed', e); err(res, 'Failed to fetch menu'); }
});

/** POST /api/v1/hotel/properties/:propertyId/menu — HOST only */
router.post('/properties/:propertyId/menu', authenticate, requireRole([Role.HOST, Role.SUPER_ADMIN, Role.ADMIN]), async (req: any, res: Response) => {
  try {
    const { name, description, category, price, currency, image_url } = req.body;
    const item = await prisma.roomMenuItem.create({
      data: { room_id: Number(req.params.propertyId), name, description, category: category || 'food',
              price: Number(price), currency: currency || 'KES', image_url },
    });
    res.status(201).json({ success: true, data: item });
  } catch (e) { logger.error('Create menu item failed', e); err(res, 'Failed to create menu item'); }
});

/** PUT /api/v1/hotel/menu/:id */
router.put('/menu/:id', authenticate, requireRole([Role.HOST, Role.SUPER_ADMIN, Role.ADMIN]), async (req: any, res: Response) => {
  try {
    const item = await prisma.roomMenuItem.update({
      where: { id: Number(req.params.id) },
      data: { ...req.body, updated_at: new Date() },
    });
    ok(res, item, 'Menu item updated');
  } catch (e) { logger.error('Update menu item failed', e); err(res, 'Failed to update menu item'); }
});

/** DELETE /api/v1/hotel/menu/:id */
router.delete('/menu/:id', authenticate, requireRole([Role.HOST, Role.SUPER_ADMIN, Role.ADMIN]), async (req: any, res: Response) => {
  try {
    await prisma.roomMenuItem.update({ where: { id: Number(req.params.id) }, data: { is_available: false, updated_at: new Date() } });
    ok(res, {}, 'Menu item deactivated');
  } catch (e) { logger.error('Delete menu item failed', e); err(res, 'Failed to delete menu item'); }
});

// ─────────────────────────────────────────────────────────────────────────────
// ROOM SERVICE ORDERS
// ─────────────────────────────────────────────────────────────────────────────

/** GET /api/v1/hotel/orders — Staff/Host view all orders */
router.get('/orders', authenticate, requireRole([Role.HOST, Role.STAFF, Role.SUPER_ADMIN, Role.ADMIN]), async (req: any, res: Response) => {
  try {
    const { status, propertyId, page = 1, limit = 20 } = req.query;
    const skip = (Number(page) - 1) * Number(limit);
    const where: any = {};
    if (status) where.status = status;
    if (propertyId) {
      where.Booking = { room_id: Number(propertyId) };
    }

    const [orders, total] = await Promise.all([
      prisma.roomServiceOrder.findMany({
        where,
        skip,
        take: Number(limit),
        orderBy: { created_at: 'desc' },
        include: {
          GuestUser: { select: { id: true, name: true, email: true } },
          RoomType: { select: { id: true, name: true } },
          Booking: { select: { id: true, room_id: true, check_in: true, check_out: true } },
          Items: { include: { MenuItem: true } },
        },
      }),
      prisma.roomServiceOrder.count({ where }),
    ]);

    ok(res, { orders, pagination: { page: Number(page), limit: Number(limit), total, pages: Math.ceil(total / Number(limit)) } });
  } catch (e) { logger.error('Get orders failed', e); err(res, 'Failed to fetch orders'); }
});

/** POST /api/v1/hotel/orders — CLIENT places a room service order */
router.post('/orders', authenticate, requireRole([Role.CLIENT, Role.SUPER_ADMIN]), async (req: any, res: Response) => {
  try {
    const { booking_id, room_type_id, items, notes } = req.body;

    if (!booking_id || !items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ success: false, error: 'booking_id and items are required' });
    }

    // Verify booking belongs to user
    const booking = await prisma.booking.findFirst({ where: { id: Number(booking_id), user_id: req.user.id } });
    if (!booking) return err(res, 'Booking not found or not yours', 404);

    // Calculate total
    let totalAmount = 0;
    const menuItemIds = items.map((i: any) => Number(i.menu_item_id));
    const menuItems = await prisma.roomMenuItem.findMany({ where: { id: { in: menuItemIds } } });

    const itemsData = items.map((item: any) => {
      const menuItem = menuItems.find((m: any) => m.id === Number(item.menu_item_id));
      if (!menuItem) throw new Error(`Menu item ${item.menu_item_id} not found`);
      const qty = Number(item.quantity) || 1;
      totalAmount += menuItem.price * qty;
      return { menu_item_id: menuItem.id, quantity: qty, unit_price: menuItem.price, notes: item.notes };
    });

    const order = await prisma.roomServiceOrder.create({
      data: {
        booking_id: Number(booking_id),
        room_type_id: room_type_id ? Number(room_type_id) : undefined,
        guest_user_id: req.user.id,
        total_amount: totalAmount,
        currency: menuItems[0]?.currency || 'KES',
        notes,
        Items: { create: itemsData },
      },
      include: { Items: { include: { MenuItem: true } } },
    });

    res.status(201).json({ success: true, data: order });
  } catch (e: any) { logger.error('Create order failed', e); err(res, e.message || 'Failed to create order'); }
});

/** GET /api/v1/hotel/orders/my — CLIENT views their own orders */
router.get('/orders/my', authenticate, async (req: any, res: Response) => {
  try {
    const orders = await prisma.roomServiceOrder.findMany({
      where: { guest_user_id: req.user.id },
      orderBy: { created_at: 'desc' },
      include: { Items: { include: { MenuItem: true } }, RoomType: true },
    });
    ok(res, orders);
  } catch (e) { logger.error('Get my orders failed', e); err(res, 'Failed to fetch orders'); }
});

/** PUT /api/v1/hotel/orders/:id/status — STAFF/HOST updates order status */
router.put('/orders/:id/status', authenticate, requireRole([Role.STAFF, Role.HOST, Role.SUPER_ADMIN, Role.ADMIN]), async (req: any, res: Response) => {
  try {
    const { status, assigned_staff_id } = req.body;
    const validStatuses = ['pending', 'confirmed', 'preparing', 'delivered', 'cancelled'];
    if (!validStatuses.includes(status)) return err(res, `Invalid status. Must be: ${validStatuses.join(', ')}`, 400);

    const data: any = { status, updated_at: new Date() };
    if (status === 'delivered') data.completed_at = new Date();
    if (assigned_staff_id) data.assigned_staff_id = Number(assigned_staff_id);

    const order = await prisma.roomServiceOrder.update({
      where: { id: Number(req.params.id) },
      data,
      include: { GuestUser: { select: { id: true, name: true, email: true } }, Items: { include: { MenuItem: true } } },
    });

    // Notify guest
    if (status === 'delivered') {
      await prisma.notification.create({
        data: {
          user_id: order.guest_user_id,
          type: 'room_service_delivered',
          title: 'Room Service Delivered',
          message: 'Your room service order has been delivered. Enjoy!',
        },
      });
    }

    ok(res, order, `Order status updated to ${status}`);
  } catch (e) { logger.error('Update order status failed', e); err(res, 'Failed to update order status'); }
});

// ─────────────────────────────────────────────────────────────────────────────
// MINIBAR
// ─────────────────────────────────────────────────────────────────────────────

/** GET /api/v1/hotel/properties/:propertyId/minibar */
router.get('/properties/:propertyId/minibar', async (req: Request, res: Response) => {
  try {
    const items = await prisma.minibarItem.findMany({
      where: { room_id: Number(req.params.propertyId), is_active: true },
      orderBy: { category: 'asc' },
    });
    ok(res, items);
  } catch (e) { logger.error('Get minibar failed', e); err(res, 'Failed to fetch minibar'); }
});

/** POST /api/v1/hotel/properties/:propertyId/minibar — HOST only */
router.post('/properties/:propertyId/minibar', authenticate, requireRole([Role.HOST, Role.SUPER_ADMIN, Role.ADMIN]), async (req: any, res: Response) => {
  try {
    const { name, price, currency, quantity, category } = req.body;
    const item = await prisma.minibarItem.create({
      data: { room_id: Number(req.params.propertyId), name, price: Number(price), currency: currency || 'KES',
              quantity: Number(quantity) || 0, category: category || 'beverage' },
    });
    res.status(201).json({ success: true, data: item });
  } catch (e) { logger.error('Create minibar item failed', e); err(res, 'Failed to create minibar item'); }
});

/** PUT /api/v1/hotel/minibar/:id */
router.put('/minibar/:id', authenticate, requireRole([Role.HOST, Role.SUPER_ADMIN, Role.ADMIN]), async (req: any, res: Response) => {
  try {
    const item = await prisma.minibarItem.update({
      where: { id: Number(req.params.id) },
      data: { ...req.body, updated_at: new Date() },
    });
    ok(res, item, 'Minibar item updated');
  } catch (e) { logger.error('Update minibar item failed', e); err(res, 'Failed to update minibar item'); }
});

// ─────────────────────────────────────────────────────────────────────────────
// HOUSEKEEPING
// ─────────────────────────────────────────────────────────────────────────────

/** GET /api/v1/hotel/housekeeping — STAFF/HOST view schedule */
router.get('/housekeeping', authenticate, requireRole([Role.STAFF, Role.HOST, Role.SUPER_ADMIN, Role.ADMIN]), async (req: any, res: Response) => {
  try {
    const { propertyId, date, status } = req.query;
    const where: any = {};
    if (propertyId) where.room_id = Number(propertyId);
    if (status) where.status = status;
    if (date) {
      const d = new Date(String(date));
      const next = new Date(d); next.setDate(next.getDate() + 1);
      where.scheduled_date = { gte: d, lt: next };
    }

    const schedules = await prisma.housekeepingSchedule.findMany({
      where,
      orderBy: [{ scheduled_date: 'asc' }, { shift: 'asc' }],
      include: {
        Room: { select: { id: true, name: true, address: true } },
        AssignedStaff: { select: { id: true, name: true } },
      },
    });
    ok(res, schedules);
  } catch (e) { logger.error('Get housekeeping failed', e); err(res, 'Failed to fetch housekeeping schedule'); }
});

/** POST /api/v1/hotel/housekeeping — HOST schedules housekeeping */
router.post('/housekeeping', authenticate, requireRole([Role.HOST, Role.SUPER_ADMIN, Role.ADMIN]), async (req: any, res: Response) => {
  try {
    const { room_id, scheduled_date, shift, assigned_staff_id, notes } = req.body;
    const schedule = await prisma.housekeepingSchedule.create({
      data: {
        room_id: Number(room_id),
        scheduled_date: new Date(scheduled_date),
        shift: shift || 'morning',
        assigned_staff_id: assigned_staff_id ? Number(assigned_staff_id) : undefined,
        notes,
      },
    });
    res.status(201).json({ success: true, data: schedule });
  } catch (e) { logger.error('Create housekeeping failed', e); err(res, 'Failed to create schedule'); }
});

/** PUT /api/v1/hotel/housekeeping/:id/status — STAFF updates status */
router.put('/housekeeping/:id/status', authenticate, requireRole([Role.STAFF, Role.HOST, Role.SUPER_ADMIN, Role.ADMIN]), async (req: any, res: Response) => {
  try {
    const { status } = req.body;
    const data: any = { status, updated_at: new Date() };
    if (status === 'completed') data.completed_at = new Date();

    const schedule = await prisma.housekeepingSchedule.update({ where: { id: Number(req.params.id) }, data });
    ok(res, schedule, `Housekeeping schedule updated to ${status}`);
  } catch (e) { logger.error('Update housekeeping failed', e); err(res, 'Failed to update housekeeping'); }
});

export default router;
