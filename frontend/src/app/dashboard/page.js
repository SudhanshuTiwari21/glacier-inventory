"use client";

import { useEffect, useState } from "react";
import api from "@/lib/api";
import ProtectedPage from "@/components/ProtectedPage";

export default function DashboardPage() {
  const [data, setData] = useState(null);

  useEffect(() => {
    api.get("/dashboard").then((res) => setData(res.data)).catch(() => setData(null));
  }, []);

  return (
    <ProtectedPage>
      <h2 className="mb-4 text-2xl font-bold text-slate-900">Dashboard</h2>
      {data ? (
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          <div className="rounded border border-slate-200 bg-white p-4 text-slate-900 shadow-sm">
            Products: {data.totalProducts}
          </div>
          <div className="rounded border border-slate-200 bg-white p-4 text-slate-900 shadow-sm">
            Total Stock: {data.totalStock}
          </div>
          <div className="rounded border border-slate-200 bg-white p-4 text-slate-900 shadow-sm">
            Estimated Value: {data.estimatedValue}
          </div>
          <div className="rounded border border-slate-200 bg-white p-4 text-rose-600 shadow-sm">
            Low Stock: {data.lowStockCount}
          </div>
        </div>
      ) : (
        <p className="text-slate-600">Load dashboard after logging in.</p>
      )}
    </ProtectedPage>
  );
}
