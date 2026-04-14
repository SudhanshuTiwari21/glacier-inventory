"use client";

import { useEffect, useState } from "react";
import api from "@/lib/api";
import ProtectedPage from "@/components/ProtectedPage";

const initialForm = {
  product: "",
  supplier: "",
  quantity: "",
  unitCost: "",
  purchaseDate: "",
};

export default function PurchasesPage() {
  const [items, setItems] = useState([]);
  const [products, setProducts] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState("");
  const [error, setError] = useState("");

  const loadData = async () => {
    try {
      const [purchasesRes, productsRes, suppliersRes] = await Promise.all([
        api.get("/purchases"),
        api.get("/products?limit=100"),
        api.get("/suppliers"),
      ]);
      setItems(purchasesRes.data || []);
      setProducts(productsRes.data.items || []);
      setSuppliers(suppliersRes.data || []);
    } catch {
      setItems([]);
      setProducts([]);
      setSuppliers([]);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      loadData();
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      const payload = {
        ...form,
        quantity: Number(form.quantity),
        unitCost: Number(form.unitCost),
        purchaseDate: form.purchaseDate || undefined,
      };
      if (editingId) {
        await api.put(`/purchases/${editingId}`, payload);
      } else {
        await api.post("/purchases", payload);
      }
      setForm(initialForm);
      setEditingId("");
      loadData();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to record purchase");
    }
  };

  const handleEdit = (purchase) => {
    setEditingId(purchase._id);
    setForm({
      product: purchase.product?._id || "",
      supplier: purchase.supplier?._id || "",
      quantity: String(purchase.quantity || ""),
      unitCost: String(purchase.unitCost || ""),
      purchaseDate: purchase.purchaseDate ? new Date(purchase.purchaseDate).toISOString().slice(0, 10) : "",
    });
  };

  const handleDelete = async (id) => {
    const ok = window.confirm("Delete this purchase?");
    if (!ok) return;
    try {
      await api.delete(`/purchases/${id}`);
      if (editingId === id) {
        setEditingId("");
        setForm(initialForm);
      }
      loadData();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to delete purchase");
    }
  };

  return (
    <ProtectedPage>
      <h2 className="mb-4 text-2xl font-bold text-slate-900">Purchases</h2>
      <form
        onSubmit={handleSubmit}
        className="mb-6 grid gap-3 rounded border border-slate-200 bg-white p-4 text-slate-900 shadow-sm md:grid-cols-5"
      >
        <select
          className="rounded border border-slate-300 px-3 py-2"
          value={form.product}
          onChange={(e) => setForm((prev) => ({ ...prev, product: e.target.value }))}
          required
        >
          <option value="">Select Product</option>
          {products.map((product) => (
            <option key={product._id} value={product._id}>
              {product.name} ({product.sku})
            </option>
          ))}
        </select>
        <select
          className="rounded border border-slate-300 px-3 py-2"
          value={form.supplier}
          onChange={(e) => setForm((prev) => ({ ...prev, supplier: e.target.value }))}
          required
        >
          <option value="">Select Supplier</option>
          {suppliers.map((supplier) => (
            <option key={supplier._id} value={supplier._id}>
              {supplier.name}
            </option>
          ))}
        </select>
        <input
          type="number"
          min="1"
          className="rounded border border-slate-300 px-3 py-2"
          placeholder="Quantity"
          value={form.quantity}
          onChange={(e) => setForm((prev) => ({ ...prev, quantity: e.target.value }))}
          required
        />
        <input
          type="number"
          min="0"
          step="0.01"
          className="rounded border border-slate-300 px-3 py-2"
          placeholder="Unit Cost"
          value={form.unitCost}
          onChange={(e) => setForm((prev) => ({ ...prev, unitCost: e.target.value }))}
          required
        />
        <input
          type="date"
          className="rounded border border-slate-300 px-3 py-2"
          value={form.purchaseDate}
          onChange={(e) => setForm((prev) => ({ ...prev, purchaseDate: e.target.value }))}
        />
        <div className="flex gap-2">
          <button type="submit" className="w-fit rounded bg-slate-900 px-4 py-2 text-white">
            {editingId ? "Update Purchase" : "Record Purchase"}
          </button>
          {editingId ? (
            <button
              type="button"
              onClick={() => {
                setEditingId("");
                setForm(initialForm);
              }}
              className="w-fit rounded border border-slate-300 px-4 py-2"
            >
              Cancel
            </button>
          ) : null}
        </div>
      </form>
      {error ? <p className="mb-3 text-sm text-rose-600">{error}</p> : null}
      <div className="grid gap-3">
        {items.map((purchase) => (
          <div key={purchase._id} className="rounded border border-slate-200 bg-white p-4 text-slate-900 shadow-sm">
            <p className="font-semibold">{purchase.product?.name || "Unknown product"}</p>
            <p className="text-sm text-slate-600">
              Qty: {purchase.quantity} | Cost: {purchase.totalCost}
            </p>
            <p className="text-sm text-slate-600">Supplier: {purchase.supplier?.name || "-"}</p>
            <div className="mt-3 flex gap-2">
              <button
                type="button"
                onClick={() => handleEdit(purchase)}
                className="rounded bg-amber-500 px-2 py-1 text-xs text-white"
              >
                Edit
              </button>
              <button
                type="button"
                onClick={() => handleDelete(purchase._id)}
                className="rounded bg-rose-600 px-2 py-1 text-xs text-white"
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </ProtectedPage>
  );
}
