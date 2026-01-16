const pool = require("../config/db");
const logger = require("../utils/logger");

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
 * Get all expenses
 */
exports.getAllExpenses = async (req, res) => {
  try {
    const ownerId = req.user.id;
    const result = await pool.query(
      "SELECT * FROM expenses WHERE owner_id = $1 ORDER BY expense_date DESC",
      [ownerId]
    );
    res.json(result.rows);
  } catch (error) {
    logger.error(`Get Expenses Error: ${error.message}`);
    res.status(500).json({ message: error.message });
  }
};

/**
 * Create new expense (Hardened CRUD)
 */
exports.createExpense = async (req, res) => {
  try {
    const ownerId = req.user.id;
    // Support both 'notes' and 'description' keys from different platforms
    const { category, amount, expense_date, notes, description } = req.body;
    const finalNotes = notes || description || "";

    if (!category || !amount || !expense_date) {
      return res.status(400).json({ message: "Category, amount, and date are required." });
    }

    const result = await pool.query(
      "INSERT INTO expenses (owner_id, category, amount, expense_date, notes) VALUES ($1, $2, $3, $4, $5) RETURNING *",
      [ownerId, category, amount, expense_date, finalNotes]
    );
    
    logger.info(`Expense Created: ID ${result.rows[0].id} by Owner ${ownerId}`);
    res.status(201).json(result.rows[0]);
  } catch (error) {
    logger.error(`Create Expense Error: ${error.message}`);
    res.status(500).json({ message: error.message });
  }
};

/**
 * Delete expense (Hardened CRUD)
 */
exports.deleteExpense = async (req, res) => {
  try {
    const ownerId = req.user.id;
    const { id } = req.params;
    
    const result = await pool.query(
      "DELETE FROM expenses WHERE id = $1 AND owner_id = $2 RETURNING *", 
      [id, ownerId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Expense record not found or unauthorized." });
    }

    logger.info(`Expense Deleted: ID ${id} by Owner ${ownerId}`);
    res.json({ message: "Expense deleted successfully", deletedRecord: result.rows[0] });
  } catch (error) {
    logger.error(`Delete Expense Error: ${error.message}`);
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
