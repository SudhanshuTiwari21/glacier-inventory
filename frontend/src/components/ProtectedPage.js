"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import NavBar from "./NavBar";

export default function ProtectedPage({ children }) {
  const router = useRouter();

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      router.replace("/login");
    }
  }, [router]);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <NavBar />
      <main className="mx-auto max-w-6xl p-6 text-slate-900">{children}</main>
    </div>
  );
}
