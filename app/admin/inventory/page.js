"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";

export default function AdminInventoryPage() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all"); // all | low | out
  const [savingId, setSavingId] = useState(null);
  const [editValues, setEditValues] = useState({});

  async function loadProducts() {
    setLoading(true);
    const res = await fetch("/api/products");
    const data = await res.json();
    setProducts(data.products || []);
    setLoading(false);
  }

  useEffect(() => {
    loadProducts();
  }, []);

  async function saveStock(id) {
    const value = editValues[id];
    if (value === undefined) return;
    setSavingId(id);
    const res = await fetch(`/api/products/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ stock: Number(value) }),
    });
    setSavingId(null);
    if (res.ok) {
      setProducts((prev) => prev.map((p) => (p._id === id ? { ...p, stock: Number(value) } : p)));
      setEditValues((prev) => {
        const next = { ...prev };
        delete next[id];
        return next;
      });
    }
  }

  const filtered = products
    .filter((p) => p.name.toLowerCase().includes(search.toLowerCase()))
    .filter((p) => {
      if (filter === "low") return p.stock > 0 && p.stock <= p.lowStockThreshold;
      if (filter === "out") return p.stock <= 0;
      return true;
    });

  const lowCount = products.filter((p) => p.stock > 0 && p.stock <= p.lowStockThreshold).length;
  const outCount = products.filter((p) => p.stock <= 0).length;

  function StockEditor({ p }) {
    return (
      <div className="flex items-center gap-2">
        <input
          type="number"
          min="0"
          placeholder={String(p.stock)}
          value={editValues[p._id] ?? ""}
          onChange={(e) => setEditValues((prev) => ({ ...prev, [p._id]: e.target.value }))}
          className="w-20 rounded-lg border border-[#E9E5DB] px-2 py-1.5 text-sm outline-none focus:border-forest"
        />
        <button
          onClick={() => saveStock(p._id)}
          disabled={savingId === p._id || editValues[p._id] === undefined}
          className="rounded-full bg-forest px-4 py-1.5 text-xs font-semibold text-ivory hover:bg-forest-light disabled:opacity-40"
        >
          {savingId === p._id ? "..." : "Save"}
        </button>
      </div>
    );
  }

  return (
    <div>
      <div className="flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-xl font-bold text-forest sm:text-2xl">Inventory</h1>
          <p className="mt-1 text-sm text-muted">Track and update stock levels across all products</p>
        </div>
        <input
          type="text"
          placeholder="Search products..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full rounded-full border border-[#E9E5DB] bg-white px-4 py-2 text-sm outline-none focus:border-forest sm:w-64"
        />
      </div>

      <div className="mt-6 grid grid-cols-3 gap-2 sm:gap-4">
        <div className="rounded-xl2 border border-[#E9E5DB] bg-white p-3 shadow-card sm:p-5">
          <p className="text-[11px] font-medium text-muted sm:text-xs">Total Products</p>
          <p className="mt-1 font-display text-lg font-bold text-forest sm:mt-2 sm:text-2xl">{products.length}</p>
        </div>
        <div className="rounded-xl2 border border-[#E9E5DB] bg-white p-3 shadow-card sm:p-5">
          <p className="text-[11px] font-medium text-muted sm:text-xs">Low Stock</p>
          <p className="mt-1 font-display text-lg font-bold text-[#168B20] sm:mt-2 sm:text-2xl">{lowCount}</p>
        </div>
        <div className="rounded-xl2 border border-[#E9E5DB] bg-white p-3 shadow-card sm:p-5">
          <p className="text-[11px] font-medium text-muted sm:text-xs">Out of Stock</p>
          <p className="mt-1 font-display text-lg font-bold text-[#DC2626] sm:mt-2 sm:text-2xl">{outCount}</p>
        </div>
      </div>

      <div className="mt-6 flex gap-2 overflow-x-auto pb-1">
        {[
          ["all", "All"],
          ["low", "Low Stock"],
          ["out", "Out of Stock"],
        ].map(([key, label]) => (
          <button
            key={key}
            onClick={() => setFilter(key)}
            className={`shrink-0 rounded-full border px-4 py-1.5 text-xs font-semibold ${filter === key ? "border-forest bg-forest text-ivory" : "border-[#E9E5DB] text-ink/70"}`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Mobile: stacked cards */}
      <div className="mt-4 space-y-3 md:hidden">
        {loading ? (
          <p className="py-8 text-center text-sm text-muted">Loading...</p>
        ) : filtered.length === 0 ? (
          <p className="py-8 text-center text-sm text-muted">No products found.</p>
        ) : (
          filtered.map((p) => {
            const image = p.media?.find((m) => m.type === "image")?.url || p.images?.[0]?.url;
            return (
              <div key={p._id} className="rounded-xl2 border border-[#E9E5DB] bg-white p-4 shadow-card">
                <div className="flex items-start justify-between gap-3">
                  <Link href={`/products/${p.slug}`} className="flex min-w-0 items-center gap-3">
                    <div className="h-11 w-11 shrink-0 overflow-hidden rounded-lg bg-champagne">
                      {image ? (
                        <Image src={image} alt="" width={44} height={44} className="h-full w-full object-cover" />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-[9px] text-muted">
                          No image
                        </div>
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-ink">{p.name}</p>
                      <p className="truncate text-xs text-ink/60">{p.category?.name}</p>
                    </div>
                  </Link>
                  <span
                    className={`shrink-0 text-sm font-semibold ${
                      p.stock <= 0
                        ? "text-[#DC2626]"
                        : p.stock <= p.lowStockThreshold
                        ? "text-[#168B20]"
                        : "text-ink/70"
                    }`}
                  >
                    {p.stock} in stock
                  </span>
                </div>
                <p className="mt-2 text-xs text-ink/50">Low stock alert at {p.lowStockThreshold}</p>
                <div className="mt-3 border-t border-[#E9E5DB] pt-3">
                  <StockEditor p={p} />
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Tablet & desktop: table */}
      <div className="mt-4 hidden overflow-x-auto rounded-xl2 border border-[#E9E5DB] bg-white shadow-card md:block">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-[#E9E5DB] bg-champagne/50 text-xs uppercase tracking-wide text-muted">
            <tr>
              <th className="px-4 py-3">Product</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Current Stock</th>
              <th className="px-4 py-3">Low Stock Alert At</th>
              <th className="px-4 py-3">Update Stock</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={5} className="px-4 py-8 text-center text-muted">Loading...</td></tr>
            ) : filtered.length === 0 ? (
              <tr><td colSpan={5} className="px-4 py-8 text-center text-muted">No products found.</td></tr>
            ) : (
              filtered.map((p) => {
                const image = p.media?.find((m) => m.type === "image")?.url || p.images?.[0]?.url;
                return (
                  <tr key={p._id} className="border-b border-[#E9E5DB] last:border-0">
                    <td className="px-4 py-3">
                      <Link href={`/products/${p.slug}`} className="flex items-center gap-3 group w-fit">
                        <div className="h-10 w-10 shrink-0 overflow-hidden rounded-lg bg-champagne">
                          {image ? (
                            <Image src={image} alt="" width={40} height={40} className="h-full w-full object-cover" />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center text-[9px] text-muted">
                              No image
                            </div>
                          )}
                        </div>
                        <span className="font-medium text-ink group-hover:text-forest group-hover:underline">
                          {p.name}
                        </span>
                      </Link>
                    </td>
                    <td className="px-4 py-3 text-ink/70">{p.category?.name}</td>
                    <td className="px-4 py-3">
                      <span
                        className={
                          p.stock <= 0
                            ? "font-semibold text-[#DC2626]"
                            : p.stock <= p.lowStockThreshold
                            ? "font-semibold text-[#168B20]"
                            : "text-ink/70"
                        }
                      >
                        {p.stock}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-ink/70">{p.lowStockThreshold}</td>
                    <td className="px-4 py-3">
                      <StockEditor p={p} />
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}