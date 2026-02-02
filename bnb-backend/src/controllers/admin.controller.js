const pool = require("../config/db");
const bcrypt = require("bcrypt");

exports.getDashboardStats = async (req, res) => {
  try {
    const revenue = await pool.query("SELECT SUM(amount) as sum FROM payments WHERE status = 'paid'");
    const bookings = await pool.query("SELECT COUNT(*) FROM bookings");
    const expenses = await pool.query("SELECT SUM(amount) as sum FROM expenses");
    const clients = await pool.query("SELECT COUNT(*) FROM users WHERE role = 'client'");

    // Get monthly data for charts
    const currentMonth = new Date();
    const last6Months = Array.from({ length: 6 }, (_, i) => {
      const date = new Date(currentMonth);
      date.setMonth(date.getMonth() - i);
      return date;
    }).reverse();

    const revenueExpensesData = await Promise.all(
      last6Months.map(async (month) => {
        const start = new Date(month.getFullYear(), month.getMonth(), 1);
        const end = new Date(month.getFullYear(), month.getMonth() + 1, 0);

        const rev = await pool.query("SELECT SUM(amount) as sum FROM payments WHERE status = 'paid' AND paid_at >= $1 AND paid_at <= $2", [start, end]);
        const exp = await pool.query("SELECT SUM(amount) as sum FROM expenses WHERE created_at >= $1 AND created_at <= $2", [start, end]);

        return {
          name: month.toLocaleString('default', { month: 'short' }),
          revenue: parseFloat(rev.rows[0].sum) || 0,
          expenses: parseFloat(exp.rows[0].sum) || 0
        };
      })
    );

    const bookingsTrendData = await Promise.all(
      last6Months.map(async (month) => {
        const start = new Date(month.getFullYear(), month.getMonth(), 1);
        const end = new Date(month.getFullYear(), month.getMonth() + 1, 0);

        const count = await pool.query("SELECT COUNT(*) as count FROM bookings WHERE created_at >= $1 AND created_at <= $2", [start, end]);

        return {
          name: month.toLocaleString('default', { month: 'short' }),
          bookings: parseInt(count.rows[0].count) || 0
        };
      })
    );

    res.json({
      monthlyRevenue: parseFloat(revenue.rows[0].sum) || 0,
      monthlyExpenses: parseFloat(expenses.rows[0].sum) || 0,
      profit: (parseFloat(revenue.rows[0].sum) || 0) - (parseFloat(expenses.rows[0].sum) || 0),
      clientsThisMonth: parseInt(clients.rows[0].count) || 0,
      bookingsTotal: parseInt(bookings.rows[0].count) || 0,
      revenueExpensesData,
      bookingsTrendData
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.createUser = async (req, res) => {
  try {
    const { name, email, phone, role, password, business_name, security_question, security_answer } = req.body;
    
    if (!name || !email || !phone || !role) {
      return res.status(400).json({ message: "Name, email, phone and role are required." });
    }

    const existing = await pool.query("SELECT 1 FROM users WHERE email = $1 OR phone = $2", [email, phone]);
    if (existing.rows.length > 0) return res.status(400).json({ message: "User already exists" });

    const passwordHash = await bcrypt.hash(password || 'Temporary123!', 10);
    const question = security_question || "What was your first pet's name?";
    const answerHash = await bcrypt.hash((security_answer || "Goldie").toLowerCase().trim(), 10);

    const result = await pool.query(`
      INSERT INTO users (name, email, phone, role, password_hash, business_name, security_question, security_answer_hash)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      RETURNING id, name, email, role
    `, [name, email, phone, role, passwordHash, business_name, question, answerHash]);

    res.status(201).json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getAllUsers = async (req, res) => {
  try {
    const result = await pool.query("SELECT id, name, email, phone, role, created_at FROM users ORDER BY created_at DESC");
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Reports
exports.getRevenueReport = async (req, res) => {
  try {
    const result = await pool.query("SELECT SUM(total_amount) as revenue FROM bookings WHERE status = 'paid'");
    res.json({ revenue: parseInt(result.rows[0].revenue) || 0 });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getExpensesReport = async (req, res) => {
  try {
    const result = await pool.query("SELECT SUM(amount) as expenses FROM expenses");
    res.json({ expenses: parseInt(result.rows[0].expenses) || 0 });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getProfitReport = async (req, res) => {
  try {
    const revenueResult = await pool.query("SELECT SUM(total_amount) as revenue FROM bookings WHERE status = 'paid'");
    const expensesResult = await pool.query("SELECT SUM(amount) as expenses FROM expenses");
    const revenue = parseInt(revenueResult.rows[0].revenue) || 0;
    const expenses = parseInt(expensesResult.rows[0].expenses) || 0;
    res.json({ profit: revenue - expenses });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getClientGrowthReport = async (req, res) => {
  try {
    const result = await pool.query("SELECT COUNT(*) as clients FROM users WHERE role = 'client'");
    res.json({ clients: parseInt(result.rows[0].clients) || 0 });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Expenses CRUD
exports.getAllExpenses = async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT e.id, e.category, e.amount, e.expense_date, e.notes, e.created_at, u.name as owner_name
      FROM expenses e
      JOIN users u ON e.owner_id = u.id
      ORDER BY e.created_at DESC
    `);
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.createExpense = async (req, res) => {
  try {
    const { owner_id, category, amount, expense_date, notes } = req.body;
    if (!owner_id || !category || !amount || !expense_date) {
      return res.status(400).json({ message: "Owner ID, category, amount, and expense date are required." });
    }
    const result = await pool.query(`
      INSERT INTO expenses (owner_id, category, amount, expense_date, notes)
      VALUES ($1, $2, $3, $4, $5)
      RETURNING id, category, amount, expense_date, notes, created_at
    `, [owner_id, category, amount, expense_date, notes]);
    res.status(201).json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.deleteExpense = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query("DELETE FROM expenses WHERE id = $1 RETURNING id", [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Expense not found" });
    }
    res.json({ message: "Expense deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
