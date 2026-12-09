import { randomUUID } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { connectToDatabase, DatabaseConfigurationError, isDatabaseConfigured } from "@/lib/mongodb";
import { SEVENTY_PRODUCTS } from "@/lib/seed-products";
import { Product } from "@/models/Product";

export type ProductVariant = {
  name: string;
  value: string;
  stock: number;
};

export interface InventoryProduct {
  _id: string;
  name: string;
  description: string;
  price: number;
  stock: number;
  category: string;
  subCategory: string;
  brand: string;
  images: string[];
  variants: ProductVariant[];
  rating: number;
  numReviews: number;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export type ProductQuery = {
  page?: number;
  limit?: number;
  search?: string;
  category?: string;
  subCategory?: string;
  sort?: "newest" | "price-asc" | "price-desc" | "rating";
  includeInactive?: boolean;
};

const LOCAL_PRODUCTS_PATH =
  process.env.VERCEL || process.env.NODE_ENV === "production"
    ? path.join(os.tmpdir(), "nova-products.json")
    : path.join(process.cwd(), ".data", "products.json");

function shouldUseLocalFallback() {
  return !isDatabaseConfigured();
}

async function readLocalProducts(): Promise<InventoryProduct[]> {
  try {
    const raw = await readFile(LOCAL_PRODUCTS_PATH, "utf8");
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) return parsed;
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
  }
  await writeLocalProducts(SEVENTY_PRODUCTS);
  return SEVENTY_PRODUCTS;
}

async function writeLocalProducts(items: InventoryProduct[]) {
  await mkdir(path.dirname(LOCAL_PRODUCTS_PATH), { recursive: true });
  await writeFile(LOCAL_PRODUCTS_PATH, JSON.stringify(items, null, 2), "utf8");
}

function serializeMongoProduct(doc: Record<string, unknown>): InventoryProduct {
  return {
    _id: String(doc._id),
    name: String(doc.name ?? ""),
    description: String(doc.description ?? ""),
    price: Number(doc.price ?? 0),
    stock: Number(doc.stock ?? 0),
    category: String(doc.category ?? ""),
    subCategory: String(doc.subCategory ?? ""),
    brand: String(doc.brand ?? ""),
    images: Array.isArray(doc.images) ? doc.images.map(String) : [],
    variants: Array.isArray(doc.variants) ? (doc.variants as ProductVariant[]) : [],
    rating: Number(doc.rating ?? 0),
    numReviews: Number(doc.numReviews ?? 0),
    isActive: doc.isActive !== false,
    createdAt: doc.createdAt ? new Date(String(doc.createdAt)).toISOString() : undefined,
    updatedAt: doc.updatedAt ? new Date(String(doc.updatedAt)).toISOString() : undefined,
  };
}

let mongoSeededChecked = false;

async function ensureMongoSeeded() {
  if (mongoSeededChecked) return;
  const count = await Product.countDocuments();
  if (count === 0) {
    const docs = SEVENTY_PRODUCTS.map(({ _id: _ignored, ...rest }) => {
      void _ignored;
      return rest;
    });
    await Product.insertMany(docs);
  }
  mongoSeededChecked = true;
}

export async function seedCatalog(replaceExisting = false) {
  if (shouldUseLocalFallback()) {
    if (replaceExisting) {
      await writeLocalProducts(SEVENTY_PRODUCTS);
      return { seeded: SEVENTY_PRODUCTS.length };
    }
    const existing = await readLocalProducts();
    const existingNames = new Set(existing.map((item) => item.name.toLowerCase()));
    const missing = SEVENTY_PRODUCTS.filter((item) => !existingNames.has(item.name.toLowerCase()));
    if (missing.length > 0) {
      await writeLocalProducts([...existing, ...missing]);
    }
    return { seeded: missing.length };
  }

  if (!isDatabaseConfigured()) throw new DatabaseConfigurationError();
  await connectToDatabase();

  if (replaceExisting) {
    await Product.deleteMany({});
  }
  const existingDocs = await Product.find({}, { name: 1 }).lean();
  const existingNames = new Set(existingDocs.map((doc) => String(doc.name).toLowerCase()));
  const missing = SEVENTY_PRODUCTS.filter((item) => !existingNames.has(item.name.toLowerCase())).map(
    ({ _id: _ignored, ...rest }) => {
      void _ignored;
      return rest;
    }
  );
  if (missing.length > 0) {
    await Product.insertMany(missing);
  }
  mongoSeededChecked = true;
  return { seeded: missing.length };
}

export async function listProducts(query: ProductQuery = {}) {
  const page = Math.max(1, query.page ?? 1);
  const limit = Math.min(200, Math.max(1, query.limit ?? 12));

  if (shouldUseLocalFallback()) {
    let items = await readLocalProducts();
    if (!query.includeInactive) {
      items = items.filter((item) => item.isActive);
    }
    if (query.category) {
      items = items.filter((item) => item.category.toLowerCase() === query.category!.toLowerCase());
    }
    if (query.subCategory) {
      items = items.filter((item) => item.subCategory.toLowerCase() === query.subCategory!.toLowerCase());
    }
    if (query.search) {
      const q = query.search.toLowerCase();
      items = items.filter((item) =>
        `${item.name} ${item.brand} ${item.category} ${item.subCategory}`.toLowerCase().includes(q)
      );
    }

    items = [...items].sort((a, b) => {
      if (query.sort === "price-asc") return a.price - b.price;
      if (query.sort === "price-desc") return b.price - a.price;
      if (query.sort === "rating") return b.rating - a.rating;
      return new Date(b.createdAt ?? 0).getTime() - new Date(a.createdAt ?? 0).getTime();
    });

    const total = items.length;
    const paged = items.slice((page - 1) * limit, page * limit);
    return { products: paged, total, page, pages: Math.max(1, Math.ceil(total / limit)) };
  }

  if (!isDatabaseConfigured()) throw new DatabaseConfigurationError();
  await connectToDatabase();
  await ensureMongoSeeded();

  const filter: Record<string, unknown> = query.includeInactive ? {} : { isActive: true };
  if (query.category) filter.category = query.category;
  if (query.subCategory) filter.subCategory = query.subCategory;
  if (query.search) filter.$text = { $search: query.search };
  const sort: Record<string, 1 | -1> =
    query.sort === "price-asc"
      ? { price: 1 }
      : query.sort === "price-desc"
        ? { price: -1 }
        : query.sort === "rating"
          ? { rating: -1, numReviews: -1 }
          : { createdAt: -1 };

  const [docs, total] = await Promise.all([
    Product.find(filter).sort(sort).skip((page - 1) * limit).limit(limit).lean(),
    Product.countDocuments(filter),
  ]);

  return {
    products: docs.map((doc) => serializeMongoProduct(doc as unknown as Record<string, unknown>)),
    total,
    page,
    pages: Math.max(1, Math.ceil(total / limit)),
  };
}

export async function getProduct(id: string) {
  if (shouldUseLocalFallback()) {
    const items = await readLocalProducts();
    return (
      items.find((item) => item._id === id && item.isActive) ??
      items.find((item) => item._id === `prod-${id}` && item.isActive) ??
      null
    );
  }

  if (!isDatabaseConfigured()) throw new DatabaseConfigurationError();
  await connectToDatabase();
  await ensureMongoSeeded();
  const doc = await Product.findOne({ _id: id, isActive: true }).lean();
  return doc ? serializeMongoProduct(doc as unknown as Record<string, unknown>) : null;
}

export async function createProduct(input: Record<string, unknown>) {
  if (shouldUseLocalFallback()) {
    const items = await readLocalProducts();
    const now = new Date().toISOString();
    const created: InventoryProduct = {
      _id: `prod-${randomUUID().slice(0, 8)}`,
      name: String(input.name ?? ""),
      description: String(input.description ?? ""),
      price: Number(input.price ?? 0),
      stock: Number(input.stock ?? 0),
      category: String(input.category ?? ""),
      subCategory: String(input.subCategory ?? ""),
      brand: String(input.brand ?? ""),
      images: Array.isArray(input.images) ? input.images.map(String) : [],
      variants: Array.isArray(input.variants) ? (input.variants as ProductVariant[]) : [],
      rating: 0,
      numReviews: 0,
      isActive: input.isActive !== false,
      createdAt: now,
      updatedAt: now,
    };
    items.unshift(created);
    await writeLocalProducts(items);
    return created;
  }

  if (!isDatabaseConfigured()) throw new DatabaseConfigurationError();
  await connectToDatabase();
  const created = await Product.create(input);
  return serializeMongoProduct(created.toObject() as unknown as Record<string, unknown>);
}

export async function updateProduct(id: string, updates: Record<string, unknown>) {
  if (shouldUseLocalFallback()) {
    const items = await readLocalProducts();
    const index = items.findIndex((item) => item._id === id);
    if (index === -1) return null;
    const updated: InventoryProduct = {
      ...items[index],
      ...updates,
      _id: items[index]._id,
      updatedAt: new Date().toISOString(),
    };
    items[index] = updated;
    await writeLocalProducts(items);
    return updated;
  }

  if (!isDatabaseConfigured()) throw new DatabaseConfigurationError();
  await connectToDatabase();
  const doc = await Product.findByIdAndUpdate(id, updates, { new: true, runValidators: true }).lean();
  return doc ? serializeMongoProduct(doc as unknown as Record<string, unknown>) : null;
}

export async function deleteProduct(id: string) {
  if (shouldUseLocalFallback()) {
    const items = await readLocalProducts();
    const next = items.filter((item) => item._id !== id);
    if (next.length === items.length) return false;
    await writeLocalProducts(next);
    return true;
  }

  if (!isDatabaseConfigured()) throw new DatabaseConfigurationError();
  await connectToDatabase();
  const deleted = await Product.findByIdAndDelete(id);
  return Boolean(deleted);
}
