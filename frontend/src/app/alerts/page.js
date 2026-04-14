"use client";

import { useEffect, useState } from "react";
import api from "@/lib/api";
import ProtectedPage from "@/components/ProtectedPage";

export default function AlertsPage() {
  const [items, setItems] = useState([]);

  useEffect(() => {
    api.get("/products/alerts/low-stock").then((res) => setItems(res.data || [])).catch(() => setItems([]));
  }, []);

  return (
    <ProtectedPage>
      <h2 className="mb-4 text-2xl font-bold text-slate-900">Low Stock Alerts</h2>
      <div className="grid gap-3">
        {items.map((item) => (
          <div key={item._id} className="rounded border border-rose-200 bg-rose-50 p-4">
            <p className="font-semibold text-rose-900">{item.name}</p>
            <p className="text-sm text-rose-700">
              Current: {item.quantity}, Threshold: {item.lowStockThreshold}
            </p>
          </div>
        ))}
      </div>
    </ProtectedPage>
  );
}
