"use client";

import { useEffect, useState } from "react";
import api from "@/lib/api";
import ProtectedPage from "@/components/ProtectedPage";

const initialForm = {
  product: "",
  quantity: "",
  unitPrice: "",
  saleDate: "",
};

export default function SalesPage() {
  const [items, setItems] = useState([]);
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState("");
  const [error, setError] = useState("");

  const loadData = async () => {
    try {
      const [salesRes, productsRes] = await Promise.all([api.get("/sales"), api.get("/products?limit=100")]);
      setItems(salesRes.data || []);
      setProducts(productsRes.data.items || []);
    } catch {
      setItems([]);
      setProducts([]);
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
        unitPrice: Number(form.unitPrice),
        saleDate: form.saleDate || undefined,
      };
      if (editingId) {
        await api.put(`/sales/${editingId}`, payload);
      } else {
        await api.post("/sales", payload);
      }
      setForm(initialForm);
      setEditingId("");
      loadData();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to record sale");
    }
  };

  const handleEdit = (sale) => {
    setEditingId(sale._id);
    setForm({
      product: sale.product?._id || "",
      quantity: String(sale.quantity || ""),
      unitPrice: String(sale.unitPrice || ""),
      saleDate: sale.saleDate ? new Date(sale.saleDate).toISOString().slice(0, 10) : "",
    });
  };

  const handleDelete = async (id) => {
    const ok = window.confirm("Delete this sale?");
    if (!ok) return;
    try {
      await api.delete(`/sales/${id}`);
      if (editingId === id) {
        setEditingId("");
        setForm(initialForm);
      }
      loadData();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to delete sale");
    }
  };

  return (
    <ProtectedPage>
      <h2 className="mb-4 text-2xl font-bold text-slate-900">Sales</h2>
      <form
        onSubmit={handleSubmit}
        className="mb-6 grid gap-3 rounded border border-slate-200 bg-white p-4 text-slate-900 shadow-sm md:grid-cols-4"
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
              {product.name} ({product.sku}) - Stock: {product.quantity}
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
          placeholder="Unit Price"
          value={form.unitPrice}
          onChange={(e) => setForm((prev) => ({ ...prev, unitPrice: e.target.value }))}
          required
        />
        <input
          type="date"
          className="rounded border border-slate-300 px-3 py-2"
          value={form.saleDate}
          onChange={(e) => setForm((prev) => ({ ...prev, saleDate: e.target.value }))}
        />
        <div className="flex gap-2">
          <button type="submit" className="w-fit rounded bg-slate-900 px-4 py-2 text-white">
            {editingId ? "Update Sale" : "Record Sale"}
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
        {items.map((sale) => (
          <div key={sale._id} className="rounded border border-slate-200 bg-white p-4 text-slate-900 shadow-sm">
            <p className="font-semibold">{sale.product?.name || "Unknown product"}</p>
            <p className="text-sm text-slate-600">
              Qty: {sale.quantity} | Revenue: {sale.totalRevenue}
            </p>
            <div className="mt-3 flex gap-2">
              <button
                type="button"
                onClick={() => handleEdit(sale)}
                className="rounded bg-amber-500 px-2 py-1 text-xs text-white"
              >
                Edit
              </button>
              <button
                type="button"
                onClick={() => handleDelete(sale._id)}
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
