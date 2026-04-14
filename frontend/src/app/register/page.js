"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import api from "@/lib/api";

export default function RegisterPage() {
  const [form, setForm] = useState({
    username: "",
    email: "",
    password: "",
    confirm: "",
    role: "staff",
  });
  const [error, setError] = useState("");
  const router = useRouter();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (form.password !== form.confirm) {
      setError("Passwords do not match");
      return;
    }
    try {
      await api.post("/auth/register", {
        username: form.username.trim(),
        email: form.email.trim(),
        password: form.password,
        role: form.role,
      });
      router.push("/login");
    } catch (err) {
      setError(err.response?.data?.message || "Registration failed");
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-100 p-4">
      <form onSubmit={handleSubmit} className="w-full max-w-md rounded bg-white p-6 text-slate-900 shadow">
        <h1 className="mb-1 text-2xl font-bold text-slate-900">Create account</h1>
        <p className="mb-4 text-sm text-slate-600">Glacier Inventory — new user registration</p>
        <div className="mb-3">
          <label htmlFor="reg-username" className="mb-1 block text-sm text-slate-700">
            Username
          </label>
          <input
            id="reg-username"
            className="w-full rounded border border-slate-300 px-3 py-2 text-slate-900 placeholder:text-slate-400"
            placeholder="your_username"
            value={form.username}
            onChange={(e) => setForm((prev) => ({ ...prev, username: e.target.value }))}
            autoComplete="username"
            required
          />
        </div>
        <div className="mb-3">
          <label htmlFor="reg-email" className="mb-1 block text-sm text-slate-700">
            Email
          </label>
          <input
            id="reg-email"
            type="email"
            className="w-full rounded border border-slate-300 px-3 py-2 text-slate-900 placeholder:text-slate-400"
            placeholder="you@example.com"
            value={form.email}
            onChange={(e) => setForm((prev) => ({ ...prev, email: e.target.value }))}
            autoComplete="email"
            required
          />
        </div>
        <div className="mb-3">
          <label htmlFor="reg-password" className="mb-1 block text-sm text-slate-700">
            Password
          </label>
          <input
            id="reg-password"
            type="password"
            className="w-full rounded border border-slate-300 px-3 py-2 text-slate-900"
            value={form.password}
            onChange={(e) => setForm((prev) => ({ ...prev, password: e.target.value }))}
            autoComplete="new-password"
            required
            minLength={8}
          />
        </div>
        <div className="mb-3">
          <label htmlFor="reg-confirm" className="mb-1 block text-sm text-slate-700">
            Confirm password
          </label>
          <input
            id="reg-confirm"
            type="password"
            className="w-full rounded border border-slate-300 px-3 py-2 text-slate-900"
            value={form.confirm}
            onChange={(e) => setForm((prev) => ({ ...prev, confirm: e.target.value }))}
            autoComplete="new-password"
            required
          />
        </div>
        <div className="mb-4">
          <label htmlFor="reg-role" className="mb-1 block text-sm text-slate-700">
            Role
          </label>
          <select
            id="reg-role"
            className="w-full rounded border border-slate-300 px-3 py-2 text-slate-900"
            value={form.role}
            onChange={(e) => setForm((prev) => ({ ...prev, role: e.target.value }))}
          >
            <option value="staff">Staff</option>
            <option value="viewer">Viewer</option>
            <option value="admin">Administrator</option>
          </select>
        </div>
        {error ? <p className="mb-3 text-sm text-rose-600">{error}</p> : null}
        <button type="submit" className="mb-4 w-full rounded bg-slate-900 py-2 font-medium text-white">
          Register
        </button>
        <p className="text-center text-sm text-slate-600">
          Already have an account?{" "}
          <Link href="/login" className="font-medium text-slate-900 underline">
            Log in
          </Link>
        </p>
      </form>
    </div>
  );
}
