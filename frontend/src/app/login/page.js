"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import api from "@/lib/api";

export default function LoginPage() {
  const [form, setForm] = useState({ username: "", password: "" });
  const [error, setError] = useState("");
  const router = useRouter();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      const { data } = await api.post("/auth/login", form);
      localStorage.setItem("token", data.token);
      router.push("/dashboard");
    } catch (err) {
      setError(err.response?.data?.message || "Login failed");
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-100 p-4">
      <form onSubmit={handleSubmit} className="w-full max-w-md rounded bg-white p-6 text-slate-900 shadow">
        <h1 className="mb-4 text-2xl font-bold text-slate-900">Glacier Inventory Login</h1>
        <div className="mb-3">
          <label htmlFor="login-username" className="mb-1 block text-sm text-slate-700">
            Username
          </label>
          <input
            id="login-username"
            className="w-full rounded border border-slate-300 px-3 py-2 text-slate-900 placeholder:text-slate-400"
            placeholder="your_username"
            value={form.username}
            onChange={(e) => setForm((prev) => ({ ...prev, username: e.target.value }))}
            required
          />
        </div>
        <div className="mb-4">
          <label htmlFor="login-password" className="mb-1 block text-sm text-slate-700">
            Password
          </label>
          <input
            id="login-password"
            type="password"
            className="w-full rounded border border-slate-300 px-3 py-2 text-slate-900"
            value={form.password}
            onChange={(e) => setForm((prev) => ({ ...prev, password: e.target.value }))}
            required
          />
        </div>
        {error ? <p className="mb-3 text-sm text-rose-600">{error}</p> : null}
        <button type="submit" className="mb-4 w-full rounded bg-slate-900 py-2 font-medium text-white">
          Login
        </button>
        <p className="text-center text-sm text-slate-600">
          No account?{" "}
          <Link href="/register" className="font-medium text-slate-900 underline">
            Register
          </Link>
        </p>
      </form>
    </div>
  );
}
