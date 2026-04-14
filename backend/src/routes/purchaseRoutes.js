const express = require("express");
const { createPurchase, deletePurchase, getPurchases, updatePurchase } = require("../controllers/purchaseController");
const { authorize, protect } = require("../middleware/auth");

const router = express.Router();

router.use(protect);
router.get("/", getPurchases);
router.post("/", authorize("admin", "staff"), createPurchase);
router.put("/:id", authorize("admin", "staff"), updatePurchase);
router.delete("/:id", authorize("admin", "staff"), deletePurchase);

module.exports = router;
