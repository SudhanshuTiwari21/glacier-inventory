const mongoose = require("mongoose");
const Purchase = require("../models/Purchase");
const Product = require("../models/Product");
const Supplier = require("../models/Supplier");

const createPurchase = async (req, res) => {
  const { product, supplier, quantity, unitCost, purchaseDate } = req.body;
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const [productDoc, supplierDoc] = await Promise.all([
      Product.findById(product).session(session),
      Supplier.findById(supplier).session(session),
    ]);
    if (!productDoc || !supplierDoc) {
      await session.abortTransaction();
      return res.status(400).json({ message: "Invalid product or supplier reference" });
    }

    const totalCost = Number(quantity) * Number(unitCost);
    const purchase = await Purchase.create(
      [
        {
          product,
          supplier,
          quantity,
          unitCost,
          totalCost,
          purchaseDate: purchaseDate || new Date(),
          recordedBy: req.user?._id,
        },
      ],
      { session }
    );

    productDoc.quantity += Number(quantity);
    await productDoc.save({ session });
    await session.commitTransaction();
    return res.status(201).json(purchase[0]);
  } catch (error) {
    await session.abortTransaction();
    return res.status(500).json({ message: error.message });
  } finally {
    session.endSession();
  }
};

const getPurchases = async (req, res) => {
  const purchases = await Purchase.find()
    .populate("product supplier recordedBy", "name sku username")
    .sort({ purchaseDate: -1 });
  return res.status(200).json(purchases);
};

const updatePurchase = async (req, res) => {
  const { product, supplier, quantity, unitCost, purchaseDate } = req.body;
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const purchaseDoc = await Purchase.findById(req.params.id).session(session);
    if (!purchaseDoc) {
      await session.abortTransaction();
      return res.status(404).json({ message: "Purchase not found" });
    }

    const [newProductDoc, oldProductDoc, supplierDoc] = await Promise.all([
      Product.findById(product).session(session),
      Product.findById(purchaseDoc.product).session(session),
      Supplier.findById(supplier).session(session),
    ]);

    if (!newProductDoc || !oldProductDoc || !supplierDoc) {
      await session.abortTransaction();
      return res.status(400).json({ message: "Invalid product or supplier reference" });
    }

    const newQty = Number(quantity);
    const oldQty = Number(purchaseDoc.quantity);

    if (String(purchaseDoc.product) === String(product)) {
      const adjustedQty = oldProductDoc.quantity - oldQty + newQty;
      if (adjustedQty < 0) {
        await session.abortTransaction();
        return res.status(400).json({ message: "Stock cannot become negative after update" });
      }
      oldProductDoc.quantity = adjustedQty;
      await oldProductDoc.save({ session });
    } else {
      const oldAdjusted = oldProductDoc.quantity - oldQty;
      if (oldAdjusted < 0) {
        await session.abortTransaction();
        return res.status(400).json({ message: "Stock cannot become negative after update" });
      }
      oldProductDoc.quantity = oldAdjusted;
      newProductDoc.quantity += newQty;
      await Promise.all([oldProductDoc.save({ session }), newProductDoc.save({ session })]);
    }

    purchaseDoc.product = product;
    purchaseDoc.supplier = supplier;
    purchaseDoc.quantity = newQty;
    purchaseDoc.unitCost = Number(unitCost);
    purchaseDoc.totalCost = newQty * Number(unitCost);
    purchaseDoc.purchaseDate = purchaseDate || purchaseDoc.purchaseDate;
    await purchaseDoc.save({ session });

    await session.commitTransaction();
    return res.status(200).json(purchaseDoc);
  } catch (error) {
    await session.abortTransaction();
    return res.status(500).json({ message: error.message });
  } finally {
    session.endSession();
  }
};

const deletePurchase = async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const purchaseDoc = await Purchase.findById(req.params.id).session(session);
    if (!purchaseDoc) {
      await session.abortTransaction();
      return res.status(404).json({ message: "Purchase not found" });
    }

    const productDoc = await Product.findById(purchaseDoc.product).session(session);
    if (!productDoc) {
      await session.abortTransaction();
      return res.status(400).json({ message: "Linked product not found" });
    }

    const adjustedQty = productDoc.quantity - Number(purchaseDoc.quantity);
    if (adjustedQty < 0) {
      await session.abortTransaction();
      return res.status(400).json({ message: "Cannot delete purchase due to dependent sales stock usage" });
    }

    productDoc.quantity = adjustedQty;
    await productDoc.save({ session });
    await Purchase.findByIdAndDelete(req.params.id).session(session);

    await session.commitTransaction();
    return res.status(200).json({ message: "Purchase deleted" });
  } catch (error) {
    await session.abortTransaction();
    return res.status(500).json({ message: error.message });
  } finally {
    session.endSession();
  }
};

module.exports = { createPurchase, getPurchases, updatePurchase, deletePurchase };
