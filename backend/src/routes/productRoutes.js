const express = require("express");
const {
  createProduct,
  deleteProduct,
  getLowStockProducts,
  getProducts,
  updateProduct,
} = require("../controllers/productController");
const { authorize, protect } = require("../middleware/auth");

const router = express.Router();

router.use(protect);
router.get("/", getProducts);
router.get("/alerts/low-stock", getLowStockProducts);
router.post("/", authorize("admin", "staff"), createProduct);
router.put("/:id", authorize("admin", "staff"), updateProduct);
router.delete("/:id", authorize("admin"), deleteProduct);

module.exports = router;
