const express = require("express");
const router = express.Router();
const auth = require("../middleware/auth.middleware");
const { role } = require("../middleware/role.middleware");
const adminController = require("../controllers/admin.controller");

// All routes here are admin only
router.use(auth);
router.use(role("admin"));

router.get("/stats", adminController.getDashboardStats);
router.get("/users", adminController.getAllUsers);
router.post("/users", adminController.createUser);

// Reports
router.get("/reports/revenue", adminController.getRevenueReport);
router.get("/reports/expenses", adminController.getExpensesReport);
router.get("/reports/profit", adminController.getProfitReport);
router.get("/reports/clients", adminController.getClientGrowthReport);

// Expenses CRUD
router.get("/expenses", adminController.getAllExpenses);
router.post("/expenses", adminController.createExpense);
router.delete("/expenses/:id", adminController.deleteExpense);

module.exports = router;
