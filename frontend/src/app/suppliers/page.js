"use client";

import { useEffect, useState } from "react";
import api from "@/lib/api";
import ProtectedPage from "@/components/ProtectedPage";

const initialForm = {
  name: "",
  contact: "",
  email: "",
  address: "",
};

export default function SuppliersPage() {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState("");
  const [error, setError] = useState("");

  const loadData = async () => {
    try {
      const res = await api.get("/suppliers");
      setItems(res.data || []);
    } catch {
      setItems([]);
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
      if (editingId) {
        await api.put(`/suppliers/${editingId}`, form);
      } else {
        await api.post("/suppliers", form);
      }
      setEditingId("");
      setForm(initialForm);
      loadData();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to save supplier");
    }
  };

  const handleEdit = (supplier) => {
    setEditingId(supplier._id);
    setForm({
      name: supplier.name || "",
      contact: supplier.contact || "",
      email: supplier.email || "",
      address: supplier.address || "",
    });
  };

  const handleDelete = async (id) => {
    const ok = window.confirm("Delete this supplier?");
    if (!ok) return;
    try {
      await api.delete(`/suppliers/${id}`);
      if (editingId === id) {
        setEditingId("");
        setForm(initialForm);
      }
      loadData();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to delete supplier");
    }
  };

  return (
    <ProtectedPage>
      <h2 className="mb-4 text-2xl font-bold text-slate-900">Suppliers</h2>
      <form
        onSubmit={handleSubmit}
        className="mb-6 grid gap-3 rounded border border-slate-200 bg-white p-4 text-slate-900 shadow-sm md:grid-cols-4"
      >
        <input
          className="rounded border border-slate-300 px-3 py-2"
          placeholder="Supplier Name"
          value={form.name}
          onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
          required
        />
        <input
          className="rounded border border-slate-300 px-3 py-2"
          placeholder="Contact Number"
          value={form.contact}
          onChange={(e) => setForm((prev) => ({ ...prev, contact: e.target.value }))}
          required
        />
        <input
          type="email"
          className="rounded border border-slate-300 px-3 py-2"
          placeholder="Email"
          value={form.email}
          onChange={(e) => setForm((prev) => ({ ...prev, email: e.target.value }))}
        />
        <input
          className="rounded border border-slate-300 px-3 py-2"
          placeholder="Address"
          value={form.address}
          onChange={(e) => setForm((prev) => ({ ...prev, address: e.target.value }))}
        />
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
      <div className="grid gap-3">
        {items.map((supplier) => (
          <div key={supplier._id} className="rounded border border-slate-200 bg-white p-4 text-slate-900 shadow-sm">
            <p className="font-semibold">{supplier.name}</p>
            <p className="text-sm text-slate-600">{supplier.contact}</p>
            <p className="text-sm text-slate-600">{supplier.email || "-"}</p>
            <p className="text-sm text-slate-600">{supplier.address || "-"}</p>
            <div className="mt-3 flex gap-2">
              <button
                type="button"
                onClick={() => handleEdit(supplier)}
                className="rounded bg-amber-500 px-2 py-1 text-xs text-white"
              >
                Edit
              </button>
              <button
                type="button"
                onClick={() => handleDelete(supplier._id)}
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
