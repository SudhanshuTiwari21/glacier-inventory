"use client";

import { useEffect, useState } from "react";
import api from "@/lib/api";
import ProtectedPage from "@/components/ProtectedPage";

const initialForm = {
  name: "",
  sku: "",
  category: "",
  unitPrice: "",
  quantity: "",
  lowStockThreshold: "",
  supplier: "",
};

export default function ProductsPage() {
  const [items, setItems] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState("");
  const [error, setError] = useState("");

  const loadData = async () => {
    try {
      const [productsRes, suppliersRes] = await Promise.all([api.get("/products?limit=100"), api.get("/suppliers")]);
      setItems(productsRes.data.items || []);
      setSuppliers(suppliersRes.data || []);
    } catch {
      setItems([]);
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
    const payload = {
      ...form,
      unitPrice: Number(form.unitPrice),
      quantity: Number(form.quantity || 0),
      lowStockThreshold: Number(form.lowStockThreshold || 0),
      supplier: form.supplier || undefined,
    };

    try {
      if (editingId) {
        await api.put(`/products/${editingId}`, payload);
      } else {
        await api.post("/products", payload);
      }
      setForm(initialForm);
      setEditingId("");
      loadData();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to save product");
    }
  };

  const handleEdit = (item) => {
    setEditingId(item._id);
    setForm({
      name: item.name || "",
      sku: item.sku || "",
      category: item.category || "",
      unitPrice: String(item.unitPrice ?? ""),
      quantity: String(item.quantity ?? 0),
      lowStockThreshold: String(item.lowStockThreshold ?? 0),
      supplier: item.supplier?._id || "",
    });
  };

  const handleDelete = async (id) => {
    const ok = window.confirm("Delete this product?");
    if (!ok) return;
    try {
      await api.delete(`/products/${id}`);
      if (editingId === id) {
        setEditingId("");
        setForm(initialForm);
      }
      loadData();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to delete product");
    }
  };

  return (
    <ProtectedPage>
      <h2 className="mb-4 text-2xl font-bold text-slate-900">Products</h2>
      <form
        onSubmit={handleSubmit}
        className="mb-6 grid gap-3 rounded border border-slate-200 bg-white p-4 text-slate-900 shadow-sm md:grid-cols-4"
      >
        <input
          className="rounded border border-slate-300 px-3 py-2"
          placeholder="Name"
          value={form.name}
          onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
          required
        />
        <input
          className="rounded border border-slate-300 px-3 py-2"
          placeholder="SKU"
          value={form.sku}
          onChange={(e) => setForm((prev) => ({ ...prev, sku: e.target.value }))}
          required
        />
        <input
          className="rounded border border-slate-300 px-3 py-2"
          placeholder="Category"
          value={form.category}
          onChange={(e) => setForm((prev) => ({ ...prev, category: e.target.value }))}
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
          type="number"
          min="0"
          className="rounded border border-slate-300 px-3 py-2"
          placeholder="Quantity"
          value={form.quantity}
          onChange={(e) => setForm((prev) => ({ ...prev, quantity: e.target.value }))}
        />
        <input
          type="number"
          min="0"
          className="rounded border border-slate-300 px-3 py-2"
          placeholder="Low Stock Threshold"
          value={form.lowStockThreshold}
          onChange={(e) => setForm((prev) => ({ ...prev, lowStockThreshold: e.target.value }))}
        />
        <select
          className="rounded border border-slate-300 px-3 py-2"
          value={form.supplier}
          onChange={(e) => setForm((prev) => ({ ...prev, supplier: e.target.value }))}
        >
          <option value="">No Supplier</option>
          {suppliers.map((supplier) => (
            <option key={supplier._id} value={supplier._id}>
              {supplier.name}
            </option>
          ))}
        </select>
        <div className="flex gap-2">
          <button type="submit" className="rounded bg-slate-900 px-4 py-2 text-white">
            {editingId ? "Update" : "Create"}
          </button>
          {editingId ? (
            <button
              type="button"
              className="rounded border border-slate-300 px-4 py-2"
              onClick={() => {
                setEditingId("");
                setForm(initialForm);
              }}
            >
              Cancel
            </button>
          ) : null}
        </div>
      </form>
      {error ? <p className="mb-3 text-sm text-rose-600">{error}</p> : null}
      <div className="overflow-x-auto rounded border border-slate-200 bg-white text-slate-900 shadow-sm">
        <table className="w-full text-left text-sm text-slate-900">
          <thead className="bg-slate-100">
            <tr>
              <th className="p-3">Name</th>
              <th className="p-3">SKU</th>
              <th className="p-3">Category</th>
              <th className="p-3">Stock</th>
              <th className="p-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {items.map((item) => (
              <tr key={item._id} className="border-t border-slate-200">
                <td className="p-3">{item.name}</td>
                <td className="p-3">{item.sku}</td>
                <td className="p-3">{item.category || "-"}</td>
                <td className="p-3">{item.quantity}</td>
                <td className="p-3">
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => handleEdit(item)}
                      className="rounded bg-amber-500 px-2 py-1 text-xs text-white"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(item._id)}
                      className="rounded bg-rose-600 px-2 py-1 text-xs text-white"
                    >
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </ProtectedPage>
  );
}
