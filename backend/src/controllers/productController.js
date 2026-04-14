const Product = require("../models/Product");

const createProduct = async (req, res) => {
  const product = await Product.create(req.body);
  return res.status(201).json(product);
};

const getProducts = async (req, res) => {
  const { search = "", category, page = 1, limit = 10 } = req.query;
  const query = {};

  if (search) {
    query.$or = [{ name: { $regex: search, $options: "i" } }, { sku: { $regex: search, $options: "i" } }];
  }
  if (category) query.category = category;

  const pageNum = Number(page);
  const limitNum = Number(limit);
  const [items, total] = await Promise.all([
    Product.find(query).populate("supplier").skip((pageNum - 1) * limitNum).limit(limitNum).sort({ createdAt: -1 }),
    Product.countDocuments(query),
  ]);

  return res.status(200).json({ items, total, page: pageNum, pages: Math.ceil(total / limitNum) });
};

const getLowStockProducts = async (req, res) => {
  const items = await Product.find({ $expr: { $lt: ["$quantity", "$lowStockThreshold"] } }).sort({ quantity: 1 });
  return res.status(200).json(items);
};

const updateProduct = async (req, res) => {
  const product = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!product) return res.status(404).json({ message: "Product not found" });
  return res.status(200).json(product);
};

const deleteProduct = async (req, res) => {
  const product = await Product.findByIdAndDelete(req.params.id);
  if (!product) return res.status(404).json({ message: "Product not found" });
  return res.status(200).json({ message: "Product deleted" });
};

module.exports = { createProduct, getProducts, getLowStockProducts, updateProduct, deleteProduct };
