const pool = require("../config/db");

/**
 * Monthly Revenue Report
 */
exports.getRevenueReport = async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT
        DATE_TRUNC('month', created_at) AS month,
        SUM(total_amount) AS revenue
      FROM bookings
      WHERE status IN ('paid', 'confirmed', 'checked_in', 'checked_out')
      GROUP BY month
      ORDER BY month;
    `);
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * Monthly Expenses Report
 */
exports.getExpensesReport = async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT
        DATE_TRUNC('month', created_at) AS month,
        SUM(amount) AS expenses
      FROM expenses
      GROUP BY month
      ORDER BY month;
    `);
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * Profit / Loss Report
 */
exports.getProfitReport = async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT
        r.month,
        r.revenue,
        COALESCE(e.expenses, 0) AS expenses,
        (r.revenue - COALESCE(e.expenses, 0)) AS profit
      FROM (
        SELECT DATE_TRUNC('month', created_at) AS month,
               SUM(total_amount) AS revenue
        FROM bookings
        WHERE status IN ('paid', 'confirmed', 'checked_in', 'checked_out')
        GROUP BY month
      ) r
      LEFT JOIN (
        SELECT DATE_TRUNC('month', created_at) AS month,
               SUM(amount) AS expenses
        FROM expenses
        GROUP BY month
      ) e
      ON r.month = e.month
      ORDER BY r.month;
    `);
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * Clients Growth Report
 */
exports.getClientGrowthReport = async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT
        DATE_TRUNC('month', created_at) AS month,
        COUNT(*) AS clients_enrolled
      FROM users
      WHERE role = 'client'
      GROUP BY month
      ORDER BY month;
    `);
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
