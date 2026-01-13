const pool = require("../config/db");

exports.checkAvailability = async (req, res) => {
  try {
    const { from, to } = req.query;

    if (!from || !to) {
      return res.status(400).json({ message: "Dates required" });
    }

    // Get rooms that are NOT booked for this period
    const result = await pool.query(`
      SELECT *
      FROM rooms
      WHERE is_active = true
      AND id NOT IN (
        SELECT room_id
        FROM bookings
        WHERE status != 'cancelled'
        AND check_in < $2
        AND check_out > $1
      )
    `, [from, to]);

    res.json({
      from,
      to,
      available_rooms: result.rows
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
