const express = require("express");
const {
  createSupplier,
  deleteSupplier,
  getSupplierProducts,
  getSuppliers,
  updateSupplier,
} = require("../controllers/supplierController");
const { authorize, protect } = require("../middleware/auth");

const router = express.Router();

router.use(protect);
router.get("/", getSuppliers);
router.get("/:id/products", getSupplierProducts);
router.post("/", authorize("admin", "staff"), createSupplier);
router.put("/:id", authorize("admin", "staff"), updateSupplier);
router.delete("/:id", authorize("admin"), deleteSupplier);

module.exports = router;
