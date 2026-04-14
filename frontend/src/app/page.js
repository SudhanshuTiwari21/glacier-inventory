import Link from "next/link";

export default function Home() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-100">
      <main className="rounded bg-white p-8 text-center shadow">
        <h1 className="mb-3 text-3xl font-bold text-slate-900">Glacier Inventory</h1>
        <p className="mb-5 text-slate-600">Smart Inventory Management System (CSN301)</p>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <Link href="/login" className="rounded bg-slate-900 px-4 py-2 text-white">
            Log in
          </Link>
          <Link href="/register" className="rounded border border-slate-300 bg-white px-4 py-2 text-slate-900">
            Register
          </Link>
        </div>
      </main>
    </div>
  );
}
