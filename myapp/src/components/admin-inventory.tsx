"use client";

import Image from "next/image";
import Link from "next/link";
import { signOut } from "next-auth/react";
import { useMemo, useState } from "react";
import type { InventoryProduct } from "@/lib/services/product.service";

const CATEGORIES = ["Living", "Dining", "Lighting", "Textiles", "Decor"];
const IMAGE_PRESETS = [
  "/images/hero-living.png",
  "/images/lamp.png",
  "/images/stoneware.png",
  "/images/textiles.png",
];

type FormState = {
  name: string;
  brand: string;
  category: string;
  subCategory: string;
  price: string;
  stock: string;
  image: string;
  description: string;
  isActive: boolean;
};

const EMPTY_FORM: FormState = {
  name: "",
  brand: "",
  category: "Living",
  subCategory: "Seating",
  price: "",
  stock: "10",
  image: "/images/hero-living.png",
  description: "",
  isActive: true,
};

function money(value: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(value);
}

function getStockBadge(product: InventoryProduct) {
  if (!product.isActive) return { label: "Inactive", tone: "muted" };
  if (product.stock === 0) return { label: "Out of stock", tone: "danger" };
  if (product.stock <= 5) return { label: "Low stock", tone: "warn" };
  return { label: "In stock", tone: "ok" };
}

export function AdminInventory({
  initialProducts,
  adminName,
  adminEmail,
}: {
  initialProducts: InventoryProduct[];
  adminName: string;
  adminEmail: string;
}) {
  const [products, setProducts] = useState<InventoryProduct[]>(initialProducts);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [page, setPage] = useState(1);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [banner, setBanner] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);

  const stats = useMemo(() => {
    const totalProducts = products.length;
    const totalUnits = products.reduce((sum, item) => sum + item.stock, 0);
    const totalValue = products.reduce((sum, item) => sum + item.price * item.stock, 0);
    const lowStock = products.filter((item) => item.isActive && item.stock > 0 && item.stock <= 5).length;
    const outOfStock = products.filter((item) => item.isActive && item.stock === 0).length;
    return { totalProducts, totalUnits, totalValue, lowStock, outOfStock };
  }, [products]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((item) => {
      if (categoryFilter !== "ALL" && item.category !== categoryFilter) return false;
      if (statusFilter === "IN_STOCK" && (!item.isActive || item.stock <= 5)) return false;
      if (statusFilter === "LOW_STOCK" && (!item.isActive || item.stock === 0 || item.stock > 5)) return false;
      if (statusFilter === "OUT_OF_STOCK" && (!item.isActive || item.stock !== 0)) return false;
      if (statusFilter === "INACTIVE" && item.isActive) return false;
      if (!q) return true;
      return `${item.name} ${item.brand} ${item.category} ${item.subCategory}`.toLowerCase().includes(q);
    });
  }, [products, search, categoryFilter, statusFilter]);

  const ADMIN_PAGE_SIZE = 15;
  const totalPages = Math.max(1, Math.ceil(filtered.length / ADMIN_PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paged = filtered.slice((safePage - 1) * ADMIN_PAGE_SIZE, safePage * ADMIN_PAGE_SIZE);

  function openCreateModal() {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setFormError("");
    setModalOpen(true);
  }

  function openEditModal(product: InventoryProduct) {
    setEditingId(product._id);
    setForm({
      name: product.name,
      brand: product.brand,
      category: product.category,
      subCategory: product.subCategory,
      price: String(product.price),
      stock: String(product.stock),
      image: product.images[0] || "/images/hero-living.png",
      description: product.description,
      isActive: product.isActive,
    });
    setFormError("");
    setModalOpen(true);
  }

  async function adjustStock(product: InventoryProduct, nextStock: number) {
    const clamped = Math.max(0, Math.floor(nextStock));
    if (clamped === product.stock) return;
    setBusyId(product._id);
    setBanner(null);

    try {
      const res = await fetch(`/api/products/${product._id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ stock: clamped }),
      });
      const data = await res.json();
      if (!res.ok) {
        setBanner({ type: "error", text: data.message || "Failed to update stock." });
        return;
      }
      setProducts((prev) => prev.map((item) => (item._id === product._id ? data : item)));
      setBanner({ type: "success", text: `Updated "${product.name}" stock to ${clamped}.` });
    } catch {
      setBanner({ type: "error", text: "Network error while updating stock." });
    } finally {
      setBusyId(null);
    }
  }

  async function handleSaveProduct(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError("");
    setSaving(true);

    const payload = {
      name: form.name.trim(),
      brand: form.brand.trim(),
      category: form.category.trim(),
      subCategory: form.subCategory.trim(),
      price: Number(form.price),
      stock: Number(form.stock),
      images: [form.image.trim()],
      description: form.description.trim(),
      isActive: form.isActive,
    };

    try {
      const url = editingId ? `/api/products/${editingId}` : "/api/products";
      const method = editingId ? "PATCH" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        const firstFieldError = data.fieldErrors
          ? (Object.values(data.fieldErrors).flat()[0] as string | undefined)
          : undefined;
        setFormError(firstFieldError || data.message || "Could not save product.");
        return;
      }

      if (editingId) {
        setProducts((prev) => prev.map((item) => (item._id === editingId ? data : item)));
        setBanner({ type: "success", text: `Saved changes to "${data.name}".` });
      } else {
        setProducts((prev) => [data, ...prev]);
        setBanner({ type: "success", text: `Added "${data.name}" to inventory.` });
      }
      setModalOpen(false);
    } catch {
      setFormError("Network error while saving product.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDeleteProduct(product: InventoryProduct) {
    if (!window.confirm(`Delete "${product.name}" from inventory?`)) return;
    setBusyId(product._id);
    setBanner(null);

    try {
      const res = await fetch(`/api/products/${product._id}`, { method: "DELETE" });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setBanner({ type: "error", text: data.message || "Could not delete product." });
        return;
      }
      setProducts((prev) => prev.filter((item) => item._id !== product._id));
      setBanner({ type: "success", text: `Removed "${product.name}" from inventory.` });
    } catch {
      setBanner({ type: "error", text: "Network error while deleting product." });
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="admin-shell">
      <header className="admin-topbar">
        <div className="shell admin-topbar-inner">
          <div className="admin-brand-group">
            <Link className="brand" href="/">
              NOVA
            </Link>
            <span className="admin-pill">Inventory Admin</span>
          </div>
          <div className="admin-user-actions">
            <span className="admin-user-meta">
              <strong>{adminName}</strong>
              <small>{adminEmail}</small>
            </span>
            <Link className="button button-light" href="/products">
              View store →
            </Link>
            <button
              type="button"
              className="button"
              onClick={() => void signOut({ callbackUrl: "/admin/login" })}
            >
              Sign out
            </button>
          </div>
        </div>
      </header>

      <main className="shell admin-main">
        <div className="admin-head">
          <div>
            <p className="eyebrow">Operations</p>
            <h1>Inventory & Stock</h1>
          </div>
          <button type="button" className="button" onClick={openCreateModal}>
            + Add product
          </button>
        </div>

        <section className="admin-stats" aria-label="Inventory summary">
          <div className="admin-stat-card">
            <span>Total products</span>
            <strong>{stats.totalProducts}</strong>
          </div>
          <div className="admin-stat-card">
            <span>Units in stock</span>
            <strong>{stats.totalUnits}</strong>
          </div>
          <div className="admin-stat-card">
            <span>Inventory value</span>
            <strong>{money(stats.totalValue)}</strong>
          </div>
          <div className="admin-stat-card">
            <span>Low / out of stock</span>
            <strong>{stats.lowStock} / {stats.outOfStock}</strong>
          </div>
        </section>

        {banner && (
          <div
            className={`form-message ${banner.type}`}
            role={banner.type === "success" ? "status" : "alert"}
            style={{ marginBottom: "20px" }}
          >
            <strong>{banner.type === "success" ? "Updated" : "Notice"}</strong>
            <span>{banner.text}</span>
          </div>
        )}

        <section className="admin-toolbar">
          <input
            type="search"
            value={search}
            onChange={(event) => {
              setPage(1);
              setSearch(event.target.value);
            }}
            placeholder="Search by product, brand, or category…"
            aria-label="Search inventory"
          />
          <select
            value={categoryFilter}
            onChange={(event) => {
              setPage(1);
              setCategoryFilter(event.target.value);
            }}
            aria-label="Filter by category"
          >
            <option value="ALL">All categories</option>
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
          <select
            value={statusFilter}
            onChange={(event) => {
              setPage(1);
              setStatusFilter(event.target.value);
            }}
            aria-label="Filter by stock status"
          >
            <option value="ALL">All statuses</option>
            <option value="IN_STOCK">In stock</option>
            <option value="LOW_STOCK">Low stock</option>
            <option value="OUT_OF_STOCK">Out of stock</option>
            <option value="INACTIVE">Inactive</option>
          </select>
        </section>

        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Product</th>
                <th>Category</th>
                <th>Price</th>
                <th>Stock level</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {paged.length === 0 ? (
                <tr>
                  <td colSpan={6} className="admin-empty">
                    No inventory items match your filters.
                  </td>
                </tr>
              ) : (
                paged.map((product) => {
                  const badge = getStockBadge(product);
                  const isBusy = busyId === product._id;
                  return (
                    <tr key={product._id}>
                      <td>
                        <div className="admin-product-cell">
                          <Image
                            src={product.images[0] || "/images/hero-living.png"}
                            alt={product.name}
                            width={48}
                            height={58}
                          />
                          <div>
                            <strong>{product.name}</strong>
                            <small>{product.brand}</small>
                          </div>
                        </div>
                      </td>
                      <td>
                        <span>{product.category}</span>
                        <small className="admin-subcat">{product.subCategory}</small>
                      </td>
                      <td>
                        <strong>{money(product.price)}</strong>
                      </td>
                      <td>
                        <div className="stock-control">
                          <button
                            type="button"
                            disabled={isBusy || product.stock <= 0}
                            onClick={() => void adjustStock(product, product.stock - 1)}
                            aria-label={`Decrease stock for ${product.name}`}
                          >
                            −
                          </button>
                          <input
                            type="number"
                            min={0}
                            value={product.stock}
                            disabled={isBusy}
                            onChange={(event) => {
                              const next = Number(event.target.value);
                              if (!Number.isNaN(next)) {
                                void adjustStock(product, next);
                              }
                            }}
                            aria-label={`Stock for ${product.name}`}
                          />
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => void adjustStock(product, product.stock + 1)}
                            aria-label={`Increase stock for ${product.name}`}
                          >
                            +
                          </button>
                        </div>
                      </td>
                      <td>
                        <span className={`status-badge ${badge.tone}`}>{badge.label}</span>
                      </td>
                      <td>
                        <div className="admin-row-actions">
                          <button
                            type="button"
                            className="text-link"
                            disabled={isBusy}
                            onClick={() => openEditModal(product)}
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            className="text-link danger"
                            disabled={isBusy}
                            onClick={() => void handleDeleteProduct(product)}
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {totalPages > 1 && (
          <div className="pagination" style={{ justifyContent: "space-between", alignItems: "center" }}>
            <span style={{ fontSize: "12px", color: "var(--muted)" }}>
              Showing {(safePage - 1) * ADMIN_PAGE_SIZE + 1}–{Math.min(safePage * ADMIN_PAGE_SIZE, filtered.length)} of {filtered.length} products
            </span>
            <div style={{ display: "flex", gap: "8px" }}>
              {Array.from({ length: totalPages }, (_, index) => index + 1).map((pageNum) => (
                <button
                  key={pageNum}
                  type="button"
                  className={safePage === pageNum ? "active" : ""}
                  onClick={() => setPage(pageNum)}
                >
                  {pageNum}
                </button>
              ))}
            </div>
          </div>
        )}
      </main>

      {modalOpen && (
        <div className="admin-modal-layer" role="dialog" aria-modal="true" aria-label="Product editor">
          <div className="search-backdrop" onClick={() => !saving && setModalOpen(false)} />
          <div className="admin-modal">
            <div className="search-dialog-head">
              <div>
                <p className="eyebrow">{editingId ? "Edit inventory" : "New inventory item"}</p>
                <h2>{editingId ? form.name || "Edit product" : "Add product"}</h2>
              </div>
              <button
                type="button"
                className="close"
                onClick={() => !saving && setModalOpen(false)}
                aria-label="Close modal"
              >
                ×
              </button>
            </div>

            <form className="admin-modal-form" onSubmit={handleSaveProduct}>
              <div className="form-grid">
                <label className="auth-field">
                  Product name
                  <input
                    required
                    value={form.name}
                    onChange={(event) => setForm((f) => ({ ...f, name: event.target.value }))}
                  />
                </label>
                <label className="auth-field">
                  Brand
                  <input
                    required
                    value={form.brand}
                    onChange={(event) => setForm((f) => ({ ...f, brand: event.target.value }))}
                  />
                </label>
              </div>

              <div className="form-grid">
                <label className="auth-field">
                  Category
                  <select
                    value={form.category}
                    onChange={(event) => setForm((f) => ({ ...f, category: event.target.value }))}
                  >
                    {CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="auth-field">
                  Sub-category
                  <input
                    required
                    value={form.subCategory}
                    onChange={(event) => setForm((f) => ({ ...f, subCategory: event.target.value }))}
                  />
                </label>
              </div>

              <div className="form-grid">
                <label className="auth-field">
                  Price (USD)
                  <input
                    required
                    type="number"
                    min={1}
                    step="0.01"
                    value={form.price}
                    onChange={(event) => setForm((f) => ({ ...f, price: event.target.value }))}
                  />
                </label>
                <label className="auth-field">
                  Stock quantity
                  <input
                    required
                    type="number"
                    min={0}
                    value={form.stock}
                    onChange={(event) => setForm((f) => ({ ...f, stock: event.target.value }))}
                  />
                </label>
              </div>

              <label className="auth-field">
                Image URL or path
                <input
                  required
                  value={form.image}
                  onChange={(event) => setForm((f) => ({ ...f, image: event.target.value }))}
                />
                <div className="preset-row">
                  {IMAGE_PRESETS.map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      className={form.image === preset ? "preset active" : "preset"}
                      onClick={() => setForm((f) => ({ ...f, image: preset }))}
                    >
                      {preset.replace("/images/", "")}
                    </button>
                  ))}
                </div>
              </label>

              <label className="auth-field">
                Description
                <textarea
                  required
                  rows={3}
                  value={form.description}
                  onChange={(event) => setForm((f) => ({ ...f, description: event.target.value }))}
                />
              </label>

              <label className="admin-checkbox">
                <input
                  type="checkbox"
                  checked={form.isActive}
                  onChange={(event) => setForm((f) => ({ ...f, isActive: event.target.checked }))}
                />
                Active in storefront catalog
              </label>

              {formError && (
                <div className="form-message error" role="alert">
                  <strong>Validation error</strong>
                  <span>{formError}</span>
                </div>
              )}

              <div className="admin-modal-actions">
                <button
                  type="button"
                  className="button button-light"
                  disabled={saving}
                  onClick={() => setModalOpen(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="button" disabled={saving}>
                  {saving ? "Saving…" : editingId ? "Save changes" : "Create product"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
