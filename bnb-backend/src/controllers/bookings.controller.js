const prisma = require("../config/db");
const { createNotification } = require("./notifications.controller");

const allowedTransitions = {
  pending: ["paid", "cancelled"],
  paid: ["confirmed", "cancelled"],
  confirmed: ["checked_in", "cancelled"],
  checked_in: ["checked_out"],
  checked_out: [],
  cancelled: []
};

exports.createBooking = async (req, res) => {
  try {
    const { room_id, check_in, check_out } = req.body;
    const userId = req.user.id;

    if (!room_id || !check_in || !check_out) {
      return res.status(400).json({ message: "Missing booking data" });
    }

    const conflict = await pool.query(`
      SELECT 1 FROM bookings
      WHERE room_id = $1
      AND status != 'cancelled'
      AND check_in < $3
      AND check_out > $2
    `, [room_id, check_in, check_out]);

    if (conflict.rows.length > 0) {
      return res.status(409).json({ message: "Room not available for selected dates" });
    }

    const roomResult = await pool.query(
      "SELECT price_per_night FROM rooms WHERE id = $1",
      [room_id]
    );

    if (roomResult.rows.length === 0) {
      return res.status(404).json({ message: "Room not found" });
    }

    const price = roomResult.rows[0].price_per_night;
    const nights =
      (new Date(check_out) - new Date(check_in)) / (1000 * 60 * 60 * 24);

    if (nights <= 0) {
      return res.status(400).json({ message: "Invalid date range" });
    }

    const totalAmount = price * nights;

    const booking = await pool.query(`
      INSERT INTO bookings
      (user_id, room_id, check_in, check_out, status, total_amount)
      VALUES ($1, $2, $3, $4, 'pending', $5)
      RETURNING *
    `, [userId, room_id, check_in, check_out, totalAmount]);

    const adminResult = await pool.query("SELECT id FROM \"User\" WHERE role = 'admin' LIMIT 1");
    if (adminResult.rows.length > 0) {
      const adminId = adminResult.rows[0].id;
      const userResult = await pool.query("SELECT name FROM \"User\" WHERE id = $1", [userId]);
      const roomNameResult = await pool.query("SELECT name FROM rooms WHERE id = $1", [room_id]);
      if (userResult.rows.length > 0 && roomNameResult.rows.length > 0) {
        const guestName = userResult.rows[0].name;
        const roomName = roomNameResult.rows[0].name;
        await createNotification(adminId, 'booking', 'New Reservation', `New Reservation: ${guestName} booked ${roomName}`);
      }
    }

    res.status(201).json(booking.rows[0]);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.updateBooking = async (req, res) => {
  try {
    const { id } = req.params;
    const { check_in, check_out } = req.body;
    const userId = req.user.id;

    const bookingRes = await pool.query("SELECT * FROM bookings WHERE id = $1 AND user_id = $2", [id, userId]);
    if (bookingRes.rows.length === 0) return res.status(404).json({ message: "Booking not found" });

    const booking = bookingRes.rows[0];
    if (booking.status !== 'pending' && booking.status !== 'paid') {
      return res.status(400).json({ message: "Cannot modify a booking that is already confirmed or checked in." });
    }

    // Check for conflicts excluding this booking
    const conflict = await pool.query(`
      SELECT 1 FROM bookings
      WHERE room_id = $1
      AND id != $2
      AND status != 'cancelled'
      AND check_in < $4
      AND check_out > $3
    `, [booking.room_id, id, check_in, check_out]);

    if (conflict.rows.length > 0) {
      return res.status(409).json({ message: "Room not available for updated dates" });
    }

    const roomResult = await pool.query("SELECT price_per_night FROM rooms WHERE id = $1", [booking.room_id]);
    const price = roomResult.rows[0].price_per_night;
    const nights = (new Date(check_out) - new Date(check_in)) / (1000 * 60 * 60 * 24);
    const totalAmount = price * nights;

    const updated = await pool.query(`
      UPDATE bookings
      SET check_in = $1, check_out = $2, total_amount = $3
      WHERE id = $4
      RETURNING *
    `, [check_in, check_out, totalAmount, id]);

    res.json(updated.rows[0]);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.updateBookingStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status: newStatus } = req.body;

    if (req.user.role !== "admin") {
      return res.status(403).json({ message: "Forbidden" });
    }

    const result = await pool.query(
      "SELECT status FROM bookings WHERE id = $1",
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Booking not found" });
    }

    const currentStatus = result.rows[0].status;

    if (!allowedTransitions[currentStatus].includes(newStatus)) {
      return res.status(400).json({
        message: `Cannot move booking from ${currentStatus} to ${newStatus}`
      });
    }

    const updated = await pool.query(
      "UPDATE bookings SET status = $1 WHERE id = $2 RETURNING *",
      [newStatus, id]
    );

    res.json(updated.rows[0]);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * ARCHIVE BOOKING (Production Soft Delete)
 */
exports.archiveBooking = async (req, res) => {
  try {
    const { id } = req.params;
    
    const result = await pool.query(
      "UPDATE bookings SET is_archived = true, archived_at = NOW() WHERE id = $1 RETURNING *",
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Booking not found" });
    }

    res.json({ message: "Record successfully moved to archives.", booking: result.rows[0] });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * GET ARCHIVED BOOKINGS
 */
exports.getArchivedBookings = async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT b.*, u.name as user_name, r.name as room_name
      FROM bookings b
      JOIN "User" u ON b.user_id = u.id
      JOIN rooms r ON b.room_id = r.id
      WHERE b.is_archived = true
      ORDER BY b.archived_at DESC
    `);
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getUserBookings = async (req, res) => {
  try {
    if (!req.user || !req.user.id) {
      return res.status(401).json({ message: "User not authenticated" });
    }

    const userId = req.user.id;

    const bookings = await prisma.booking.findMany({
      where: { user_id: userId },
      include: {
        room: {
          select: {
            name: true,
            address: true,
            images: {
              take: 1,
              select: { image_url: true }
            }
          }
        }
      },
      orderBy: { created_at: 'desc' }
    });

    // Transform to match frontend expectations
    const transformedBookings = bookings.map(booking => ({
      ...booking,
      room: booking.room ? {
        ...booking.room,
        images: booking.room.images && booking.room.images.length > 0 ? booking.room.images : [{ image_url: 'https://images.unsplash.com/photo-1566073771259-6a8506099945' }]
      } : null
    }));

    res.json(transformedBookings);
  } catch (error) {
    console.error('getUserBookings error:', error);
    res.status(500).json({ message: "Failed to fetch bookings", error: error.message });
  }
};

exports.updateNavigationStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, lat, lng } = req.body;

    const result = await pool.query(
      "UPDATE bookings SET nav_status = $1, last_known_lat = $2, last_known_lng = $3 WHERE id = $4 RETURNING *",
      [status, lat, lng, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Booking not found" });
    }

    if (status === 'arrived') {
      const room = await pool.query("SELECT owner_id FROM rooms WHERE id = $1", [result.rows[0].room_id]);
      await pool.query(
        "INSERT INTO notifications (user_id, type, title, message) VALUES ($1, $2, $3, $4)",
        [room.rows[0].owner_id, 'info', 'Guest Arrived', `Guest #${result.rows[0].user_id} has reached the property.`]
      );
    }

    res.json({ success: true, eta: "15 mins", distance: "2.5 km" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
