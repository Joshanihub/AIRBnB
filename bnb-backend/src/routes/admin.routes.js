const express = require("express");
const router = express.Router();
const auth = require("../middleware/auth.middleware");
const role = require("../middleware/role.middleware");
const adminController = require("../controllers/admin.controller");

// All routes here are admin only
router.use(auth);
router.use(role("admin"));

router.get("/reports/revenue", adminController.getRevenueReport);
router.get("/reports/expenses", adminController.getExpensesReport);
router.get("/reports/profit", adminController.getProfitReport);
router.get("/reports/clients", adminController.getClientGrowthReport);

module.exports = router;
