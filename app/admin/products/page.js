"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Modal from "@/components/Modal";
import MediaUploader from "@/components/MediaUploader";
import BulkUploadModal from "@/components/BulkUploadModal";
import * as XLSX from "xlsx";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

const EMPTY_FORM = {
  name: "",
  sku: "",
  category: "",
  price: "",
  compareAtPrice: "",
  unit: "piece",
  stock: 0,
  lowStockThreshold: 5,
  description: "",
  isFeatured: false,
  isActive: true,
  media: [],
};

const PAGE_SIZE = 20;

// Generates the next sequential SKU like "SKU-0001" based on how many products already exist
function generateSku(existingCount) {
  const next = (existingCount || 0) + 1;
  return `SKU-${String(next).padStart(4, "0")}`;
}

export default function AdminProductsPage() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [bulkOpen, setBulkOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState(null);
  const [exporting, setExporting] = useState(false);

  async function loadProducts() {
    setLoading(true);
    const params = new URLSearchParams({ page: String(page), limit: String(PAGE_SIZE) });
    if (search) params.set("search", search);
    const res = await fetch(`/api/products?${params.toString()}`);
    const data = await res.json();
    setProducts(data.products || []);
    setPagination(data.pagination || null);
    setLoading(false);
  }

  useEffect(() => {
    fetch("/api/categories")
      .then((r) => r.json())
      .then((d) => setCategories(d.categories || []));
  }, []);

  // Reset to page 1 whenever the search term changes
  useEffect(() => {
    setPage(1);
  }, [search]);

  useEffect(() => {
    loadProducts();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, search]);

  function openAdd() {
    setEditingId(null);
    const defaultCategory = categories[0]?._id || "";
    setForm({ ...EMPTY_FORM, category: defaultCategory, sku: generateSku(pagination?.total) });
    setError("");
    setModalOpen(true);
  }

  function openEdit(p) {
    setEditingId(p._id);
    setForm({
      name: p.name,
      sku: p.sku || "",
      category: p.category?._id || "",
      price: p.price,
      compareAtPrice: p.compareAtPrice || "",
      unit: p.unit,
      stock: p.stock,
      lowStockThreshold: p.lowStockThreshold,
      description: p.description || "",
      isFeatured: p.isFeatured,
      isActive: p.isActive,
      media: p.media || [],
    });
    setError("");
    setModalOpen(true);
  }

  async function handleSave(e) {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      const payload = {
        ...form,
        sku: form.sku.trim().toUpperCase(),
        price: Number(form.price),
        compareAtPrice: Number(form.compareAtPrice) || 0,
        stock: Number(form.stock),
        lowStockThreshold: Number(form.lowStockThreshold),
      };
      const res = await fetch(editingId ? `/api/products/${editingId}` : "/api/products", {
        method: editingId ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to save product.");
      setModalOpen(false);
      loadProducts();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id) {
    if (!confirm("Delete this product? This cannot be undone.")) return;
    await fetch(`/api/products/${id}`, { method: "DELETE" });
    // If this was the last item on the current page, step back a page
    if (products.length === 1 && page > 1) {
      setPage((p) => p - 1);
    } else {
      loadProducts();
    }
  }

  function goToPage(p) {
    if (p < 1 || (pagination && p > pagination.totalPages)) return;
    setPage(p);
  }

  const totalPages = pagination?.totalPages || 1;

  function getPageNumbers() {
    const pages = [];
    for (let i = 1; i <= totalPages; i++) {
      if (i === 1 || i === totalPages || Math.abs(i - page) <= 1) {
        pages.push(i);
      } else if (pages[pages.length - 1] !== "...") {
        pages.push("...");
      }
    }
    return pages;
  }

  // --- Export helpers ---

  // Fetches every product matching the current search (no pagination limit)
  async function fetchAllProductsForExport() {
    const params = new URLSearchParams();
    if (search) params.set("search", search);
    // omitting `page` and `limit` makes the API return the full unpaginated list
    const res = await fetch(`/api/products?${params.toString()}`);
    const data = await res.json();
    return data.products || [];
  }

  function buildExportRows(list) {
    return list.map((p) => ({
      SKU: p.sku,
      Name: p.name,
      Category: p.category?.name || "",
      Price: p.price,
      "Compare Price": p.compareAtPrice || 0,
      Unit: p.unit,
      Stock: p.stock,
      "Low Stock Threshold": p.lowStockThreshold,
      Status: p.isActive ? "Active" : "Hidden",
      Featured: p.isFeatured ? "Yes" : "No",
      Description: p.description || "",
    }));
  }

  async function exportExcel() {
    setExporting(true);
    try {
      const list = await fetchAllProductsForExport();
      if (list.length === 0) {
        alert("No products to export.");
        return;
      }
      const rows = buildExportRows(list);
      const worksheet = XLSX.utils.json_to_sheet(rows);

      // Reasonable column widths
      worksheet["!cols"] = [
        { wch: 14 }, // SKU
        { wch: 28 }, // Name
        { wch: 16 }, // Category
        { wch: 10 }, // Price
        { wch: 14 }, // Compare Price
        { wch: 10 }, // Unit
        { wch: 8 },  // Stock
        { wch: 10 }, // Low Stock Threshold
        { wch: 10 }, // Status
        { wch: 10 }, // Featured
        { wch: 40 }, // Description
      ];

      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, "Products");

      const dateStr = new Date().toISOString().slice(0, 10);
      XLSX.writeFile(workbook, `products-${dateStr}.xlsx`);
    } catch (err) {
      console.error(err);
      alert("Failed to export Excel file.");
    } finally {
      setExporting(false);
    }
  }

  async function exportPDF() {
    setExporting(true);
    try {
      const list = await fetchAllProductsForExport();
      if (list.length === 0) {
        alert("No products to export.");
        return;
      }

      const doc = new jsPDF({ orientation: "landscape" });
      const pageWidth = doc.internal.pageSize.getWidth();

      doc.setFontSize(16);
      doc.setTextColor(30, 60, 45);
      doc.text("Queen Care Organics", pageWidth / 2, 16, { align: "center" });

      doc.setFontSize(12);
      doc.setTextColor(80, 80, 80);
      doc.text("Product List", pageWidth / 2, 23, { align: "center" });
      doc.setFontSize(9);
      doc.text(`Generated on ${new Date().toLocaleDateString("en-IN")} · ${list.length} products`, pageWidth / 2, 29, {
        align: "center",
      });

      autoTable(doc, {
        startY: 36,
        head: [["SKU", "Name", "Category", "Price (₹)", "Stock", "Status", "Featured"]],
        body: list.map((p) => [
          p.sku,
          p.name,
          p.category?.name || "-",
          p.price,
          p.stock,
          p.isActive ? "Active" : "Hidden",
          p.isFeatured ? "Yes" : "No",
        ]),
        theme: "grid",
        headStyles: { fillColor: [184, 146, 63] },
        styles: { fontSize: 8 },
        columnStyles: {
          1: { cellWidth: 70 }, // Name column gets more room
        },
      });

      const dateStr = new Date().toISOString().slice(0, 10);
      doc.save(`products-${dateStr}.pdf`);
    } catch (err) {
      console.error(err);
      alert("Failed to export PDF.");
    } finally {
      setExporting(false);
    }
  }

  return (
    <div>
      <div className="flex flex-col gap-4 lg:flex-row lg:flex-wrap lg:items-center lg:justify-between">
        <div>
          <h1 className="font-display text-xl font-bold text-forest sm:text-2xl">Products</h1>
          <p className="mt-1 text-sm text-muted">
            {pagination ? `${pagination.total} products total` : "Loading..."}
          </p>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
          <input
            type="text"
            placeholder="Search by name or SKU..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-full border border-[#E9E5DB] bg-white px-4 py-2 text-sm outline-none focus:border-forest sm:w-56"
          />
          <div className="flex gap-2 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible sm:pb-0">
            <button
              onClick={exportExcel}
              disabled={exporting}
              className="shrink-0 rounded-full border border-[#E9E5DB] px-5 py-2 text-sm font-semibold text-[#168B20] hover:bg-[#FBF8EF] disabled:opacity-50"
            >
              {exporting ? "Exporting..." : "Export Excel"}
            </button>
            <button
              onClick={exportPDF}
              disabled={exporting}
              className="shrink-0 rounded-full border border-[#E9E5DB] px-5 py-2 text-sm font-semibold text-[#168B20] hover:bg-[#FBF8EF] disabled:opacity-50"
            >
              {exporting ? "Exporting..." : "Export PDF"}
            </button>
            <button
              onClick={() => setBulkOpen(true)}
              disabled={categories.length === 0}
              className="shrink-0 rounded-full border border-forest px-6 py-2 text-sm font-semibold text-forest hover:bg-forest/5 disabled:opacity-50"
              title={categories.length === 0 ? "Add a category first" : ""}
            >
              Bulk Upload
            </button>
            <button
              onClick={openAdd}
              disabled={categories.length === 0}
              className="shrink-0 rounded-full bg-forest px-6 py-2 text-sm font-semibold text-ivory shadow-soft hover:bg-forest-light disabled:opacity-50"
              title={categories.length === 0 ? "Add a category first" : ""}
            >
              + Add Product
            </button>
          </div>
        </div>
      </div>

      {/* Mobile: stacked cards */}
      <div className="mt-6 space-y-3 md:hidden">
        {loading ? (
          <p className="py-8 text-center text-sm text-muted">Loading...</p>
        ) : products.length === 0 ? (
          <p className="py-8 text-center text-sm text-muted">
            {search ? "No products match your search." : "No products yet. Add your first product."}
          </p>
        ) : (
          products.map((p) => (
            <div key={p._id} className="rounded-xl2 border border-[#E9E5DB] bg-white p-4 shadow-card">
              <div className="flex items-start gap-3">
                <div className="h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-champagne">
                  {p.media?.[0] &&
                    (p.media[0].type === "video" ? (
                      <video src={p.media[0].url} className="h-full w-full object-cover" muted />
                    ) : (
                      <Image src={p.media[0].url} alt="" width={48} height={48} className="h-full w-full object-cover" />
                    ))}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium text-ink">{p.name}</p>
                  <p className="font-mono text-xs text-ink/50">{p.sku}</p>
                  <p className="mt-0.5 text-xs text-ink/60">{p.category?.name}</p>
                </div>
                <span className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-medium ${p.isActive ? "bg-forest/10 text-forest" : "bg-muted/10 text-muted"}`}>
                  {p.isActive ? "Active" : "Hidden"}
                </span>
              </div>

              <div className="mt-3 flex items-center justify-between border-t border-[#E9E5DB] pt-3 text-sm">
                <span className="font-semibold text-ink">₹{p.price}</span>
                <span className={p.stock <= p.lowStockThreshold ? "font-semibold text-[#EC168C]" : "text-ink/70"}>
                  Stock: {p.stock}
                </span>
                <div className="flex gap-3">
                  <button onClick={() => openEdit(p)} className="text-xs font-semibold text-forest hover:underline">Edit</button>
                  <button onClick={() => handleDelete(p._id)} className="text-xs font-semibold text-[#EC168C] hover:underline">Delete</button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Tablet & desktop: table */}
      <div className="mt-6 hidden overflow-x-auto rounded-xl2 border border-[#E9E5DB] bg-white shadow-card md:block">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-[#E9E5DB] bg-champagne/50 text-xs uppercase tracking-wide text-muted">
            <tr>
              <th className="px-4 py-3">SKU</th>
              <th className="px-4 py-3">Product</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Price</th>
              <th className="px-4 py-3">Stock</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={7} className="px-4 py-8 text-center text-muted">Loading...</td></tr>
            ) : products.length === 0 ? (
              <tr><td colSpan={7} className="px-4 py-8 text-center text-muted">
                {search ? "No products match your search." : "No products yet. Add your first product."}
              </td></tr>
            ) : (
              products.map((p) => (
                <tr key={p._id} className="border-b border-[#E9E5DB] last:border-0">
                  <td className="px-4 py-3 font-mono text-xs text-ink/70">{p.sku}</td>
                  <td className="flex items-center gap-3 px-4 py-3">
                    <div className="h-10 w-10 overflow-hidden rounded-lg bg-champagne">
                     {p.media?.[0] &&
                        (p.media[0].type === "video" ? (
                          <video
                            src={p.media[0].url}
                            className="h-full w-full object-cover"
                            muted
                          />
                        ) : (
                          <Image
                            src={p.media[0].url}
                            alt=""
                            width={40}
                            height={40}
                            className="h-full w-full object-cover"
                          />
                        ))}
                    </div>
                    <span className="font-medium text-ink">{p.name}</span>
                  </td>
                  <td className="px-4 py-3 text-ink/70">{p.category?.name}</td>
                  <td className="px-4 py-3 text-ink/70">₹{p.price}</td>
                  <td className="px-4 py-3">
                    <span className={p.stock <= p.lowStockThreshold ? "font-semibold text-[#EC168C]" : "text-ink/70"}>
                      {p.stock}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`rounded-full px-3 py-1 text-xs font-medium ${p.isActive ? "bg-forest/10 text-forest" : "bg-muted/10 text-muted"}`}>
                      {p.isActive ? "Active" : "Hidden"}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button onClick={() => openEdit(p)} className="mr-3 text-xs font-semibold text-forest hover:underline">Edit</button>
                    <button onClick={() => handleDelete(p._id)} className="text-xs font-semibold text-[#EC168C] hover:underline">Delete</button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {pagination && pagination.totalPages > 1 && (
        <div className="mt-5 flex flex-col items-center gap-3 sm:flex-row sm:justify-between">
          <p className="text-xs text-muted">
            Showing {(pagination.page - 1) * pagination.limit + 1}–
            {Math.min(pagination.page * pagination.limit, pagination.total)} of {pagination.total} products
          </p>
          <div className="flex flex-wrap items-center justify-center gap-1.5">
            <button
              onClick={() => goToPage(page - 1)}
              disabled={page === 1}
              className="rounded-full border border-[#E9E5DB] px-3 py-1.5 text-xs font-semibold text-ink/70 hover:bg-champagne disabled:cursor-not-allowed disabled:opacity-40"
            >
              &larr; Prev
            </button>

            {getPageNumbers().map((p, i) =>
              p === "..." ? (
                <span key={`ellipsis-${i}`} className="px-2 text-xs text-muted">
                  …
                </span>
              ) : (
                <button
                  key={p}
                  onClick={() => goToPage(p)}
                  className={`h-8 w-8 rounded-full text-xs font-semibold transition ${
                    p === page
                      ? "bg-forest text-ivory"
                      : "border border-[#E9E5DB] text-ink/70 hover:bg-champagne"
                  }`}
                >
                  {p}
                </button>
              )
            )}

            <button
              onClick={() => goToPage(page + 1)}
              disabled={page === totalPages}
              className="rounded-full border border-[#E9E5DB] px-3 py-1.5 text-xs font-semibold text-ink/70 hover:bg-champagne disabled:cursor-not-allowed disabled:opacity-40"
            >
              Next &rarr;
            </button>
          </div>
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editingId ? "Edit Product" : "Add Product"} wide>
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField label="Product Name" required value={form.name} onChange={(v) => setForm({ ...form, name: v })} />
            <FormField
              label="SKU"
              required
              value={form.sku}
              onChange={() => {}}
              readOnly
              placeholder="Auto-generated"
            />
          </div>

          <label className="block">
            <span className="mb-1 block text-xs font-semibold text-ink/70">Category *</span>
            <select
              required
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              className="w-full rounded-xl border border-[#E9E5DB] px-4 py-2.5 text-sm outline-none focus:border-forest"
            >
              <option value="">Select category</option>
              {categories.map((c) => (
                <option key={c._id} value={c._id}>{c.name}</option>
              ))}
            </select>
          </label>

          <div className="grid gap-4 sm:grid-cols-4">
            <FormField label="Price (₹)" required type="number" value={form.price} onChange={(v) => setForm({ ...form, price: v })} />
            <FormField label="Compare Price" type="number" value={form.compareAtPrice} onChange={(v) => setForm({ ...form, compareAtPrice: v })} />
            <FormField label="Unit" value={form.unit} onChange={(v) => setForm({ ...form, unit: v })} placeholder="e.g. 500 ml" />
            <FormField label="Stock" required type="number" value={form.stock} onChange={(v) => setForm({ ...form, stock: v })} />
          </div>

          <label className="block">
            <span className="mb-1 block text-xs font-semibold text-ink/70">Description</span>
            <textarea
              rows={3}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full rounded-xl border border-[#E9E5DB] px-4 py-2.5 text-sm outline-none focus:border-forest"
            />
          </label>

          <label className="block">
            <span className="mb-1 block text-xs font-semibold text-ink/70">Product Images / Videos</span>
              <MediaUploader
                media={form.media}
                onChange={(media) =>
                  setForm({
                    ...form,
                    media,
                  })
                }
              />          
              </label>

          <div className="flex gap-6">
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={form.isFeatured} onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })} />
              Featured on homepage
            </label>
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={form.isActive} onChange={(e) => setForm({ ...form, isActive: e.target.checked })} />
              Active (visible in store)
            </label>
          </div>

          {error && <p className="text-sm text-[#EC168C]">{error}</p>}

          <button
            type="submit"
            disabled={saving}
            className="w-full rounded-full bg-forest px-8 py-3 text-sm font-semibold text-ivory shadow-soft hover:bg-forest-light disabled:opacity-60"
          >
            {saving ? "Saving..." : editingId ? "Save Changes" : "Add Product"}
          </button>
        </form>
      </Modal>

      <BulkUploadModal
        open={bulkOpen}
        onClose={() => setBulkOpen(false)}
        onDone={loadProducts}
      />
    </div>
  );
}

function FormField({ label, value, onChange, required, type = "text", placeholder, readOnly }) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs font-semibold text-ink/70">
        {label} {required && <span className="text-[#EC168C]">*</span>}
      </span>
      <input
        type={type}
        required={required}
        value={value}
        placeholder={placeholder}
        readOnly={readOnly}
        onChange={(e) => onChange(e.target.value)}
        className={`w-full rounded-xl border border-[#E9E5DB] px-4 py-2.5 text-sm outline-none focus:border-forest ${
          readOnly ? "bg-champagne/40 text-ink/60 cursor-not-allowed" : ""
        }`}
      />
    </label>
  );
}