const mongoose = require("mongoose");
const Sale = require("../models/Sale");
const Product = require("../models/Product");

const createSale = async (req, res) => {
  const { product, quantity, unitPrice, saleDate } = req.body;
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const productDoc = await Product.findById(product).session(session);
    if (!productDoc) {
      await session.abortTransaction();
      return res.status(400).json({ message: "Invalid product reference" });
    }

    const qty = Number(quantity);
    if (productDoc.quantity < qty) {
      await session.abortTransaction();
      return res.status(400).json({ message: "Insufficient stock" });
    }

    const totalRevenue = qty * Number(unitPrice);
    const sale = await Sale.create(
      [
        {
          product,
          quantity: qty,
          unitPrice,
          totalRevenue,
          saleDate: saleDate || new Date(),
          recordedBy: req.user?._id,
        },
      ],
      { session }
    );

    productDoc.quantity -= qty;
    await productDoc.save({ session });
    await session.commitTransaction();
    return res.status(201).json(sale[0]);
  } catch (error) {
    await session.abortTransaction();
    return res.status(500).json({ message: error.message });
  } finally {
    session.endSession();
  }
};

const getSales = async (req, res) => {
  const sales = await Sale.find().populate("product recordedBy", "name sku username").sort({ saleDate: -1 });
  return res.status(200).json(sales);
};

const updateSale = async (req, res) => {
  const { product, quantity, unitPrice, saleDate } = req.body;
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const saleDoc = await Sale.findById(req.params.id).session(session);
    if (!saleDoc) {
      await session.abortTransaction();
      return res.status(404).json({ message: "Sale not found" });
    }

    const [newProductDoc, oldProductDoc] = await Promise.all([
      Product.findById(product).session(session),
      Product.findById(saleDoc.product).session(session),
    ]);

    if (!newProductDoc || !oldProductDoc) {
      await session.abortTransaction();
      return res.status(400).json({ message: "Invalid product reference" });
    }

    const newQty = Number(quantity);
    const oldQty = Number(saleDoc.quantity);

    if (String(saleDoc.product) === String(product)) {
      const adjustedQty = oldProductDoc.quantity + oldQty - newQty;
      if (adjustedQty < 0) {
        await session.abortTransaction();
        return res.status(400).json({ message: "Insufficient stock for sale update" });
      }
      oldProductDoc.quantity = adjustedQty;
      await oldProductDoc.save({ session });
    } else {
      const newAdjusted = newProductDoc.quantity - newQty;
      if (newAdjusted < 0) {
        await session.abortTransaction();
        return res.status(400).json({ message: "Insufficient stock for target product" });
      }
      oldProductDoc.quantity += oldQty;
      newProductDoc.quantity = newAdjusted;
      await Promise.all([oldProductDoc.save({ session }), newProductDoc.save({ session })]);
    }

    saleDoc.product = product;
    saleDoc.quantity = newQty;
    saleDoc.unitPrice = Number(unitPrice);
    saleDoc.totalRevenue = newQty * Number(unitPrice);
    saleDoc.saleDate = saleDate || saleDoc.saleDate;
    await saleDoc.save({ session });

    await session.commitTransaction();
    return res.status(200).json(saleDoc);
  } catch (error) {
    await session.abortTransaction();
    return res.status(500).json({ message: error.message });
  } finally {
    session.endSession();
  }
};

const deleteSale = async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const saleDoc = await Sale.findById(req.params.id).session(session);
    if (!saleDoc) {
      await session.abortTransaction();
      return res.status(404).json({ message: "Sale not found" });
    }

    const productDoc = await Product.findById(saleDoc.product).session(session);
    if (!productDoc) {
      await session.abortTransaction();
      return res.status(400).json({ message: "Linked product not found" });
    }

    productDoc.quantity += Number(saleDoc.quantity);
    await productDoc.save({ session });
    await Sale.findByIdAndDelete(req.params.id).session(session);

    await session.commitTransaction();
    return res.status(200).json({ message: "Sale deleted" });
  } catch (error) {
    await session.abortTransaction();
    return res.status(500).json({ message: error.message });
  } finally {
    session.endSession();
  }
};

module.exports = { createSale, getSales, updateSale, deleteSale };
