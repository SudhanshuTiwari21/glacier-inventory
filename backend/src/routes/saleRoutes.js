const express = require("express");
const { createSale, deleteSale, getSales, updateSale } = require("../controllers/saleController");
const { authorize, protect } = require("../middleware/auth");

const router = express.Router();

router.use(protect);
router.get("/", getSales);
router.post("/", authorize("admin", "staff"), createSale);
router.put("/:id", authorize("admin", "staff"), updateSale);
router.delete("/:id", authorize("admin", "staff"), deleteSale);

module.exports = router;
