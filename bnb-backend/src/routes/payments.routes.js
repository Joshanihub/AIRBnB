const express = require("express");
const router = express.Router();
const auth = require("../middleware/auth.middleware");
const paymentsController = require("../controllers/payments.controller");

router.post("/mpesa/stk", auth, paymentsController.initiateStkPush);
router.post("/mpesa/callback", paymentsController.mpesaCallback);

module.exports = router;
