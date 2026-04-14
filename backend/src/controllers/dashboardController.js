const Product = require("../models/Product");
const Purchase = require("../models/Purchase");
const Sale = require("../models/Sale");

const getDashboard = async (req, res) => {
  const [products, recentPurchases, recentSales, lowStockCount] = await Promise.all([
    Product.find({}, "quantity unitPrice"),
    Purchase.find().sort({ purchaseDate: -1 }).limit(5).populate("product supplier", "name sku"),
    Sale.find().sort({ saleDate: -1 }).limit(5).populate("product", "name sku"),
    Product.countDocuments({ $expr: { $lt: ["$quantity", "$lowStockThreshold"] } }),
  ]);

  const totalProducts = products.length;
  const totalStock = products.reduce((sum, item) => sum + item.quantity, 0);
  const estimatedValue = products.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0);

  return res.status(200).json({
    totalProducts,
    totalStock,
    estimatedValue,
    lowStockCount,
    recentPurchases,
    recentSales,
  });
};

module.exports = { getDashboard };
