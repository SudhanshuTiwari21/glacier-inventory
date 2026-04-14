const Supplier = require("../models/Supplier");
const Product = require("../models/Product");

const createSupplier = async (req, res) => {
  const supplier = await Supplier.create(req.body);
  return res.status(201).json(supplier);
};

const getSuppliers = async (req, res) => {
  const { search = "" } = req.query;
  const query = search ? { name: { $regex: search, $options: "i" } } : {};
  const suppliers = await Supplier.find(query).sort({ createdAt: -1 });
  return res.status(200).json(suppliers);
};

const getSupplierProducts = async (req, res) => {
  const products = await Product.find({ supplier: req.params.id });
  return res.status(200).json(products);
};

const updateSupplier = async (req, res) => {
  const supplier = await Supplier.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!supplier) return res.status(404).json({ message: "Supplier not found" });
  return res.status(200).json(supplier);
};

const deleteSupplier = async (req, res) => {
  const linkedProductCount = await Product.countDocuments({ supplier: req.params.id });
  if (linkedProductCount > 0) {
    return res.status(400).json({ message: "Cannot delete supplier linked to products" });
  }

  const supplier = await Supplier.findByIdAndDelete(req.params.id);
  if (!supplier) return res.status(404).json({ message: "Supplier not found" });
  return res.status(200).json({ message: "Supplier deleted" });
};

module.exports = { createSupplier, getSuppliers, getSupplierProducts, updateSupplier, deleteSupplier };
