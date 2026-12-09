import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth-helpers";
import { createProduct, listProducts } from "@/lib/services/product.service";
import { productSchema } from "@/lib/validations";

export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const includeInactive = params.get("includeInactive") === "true";
  if (includeInactive) {
    const session = await getCurrentUser();
    if (session?.user?.role !== "ADMIN") {
      return NextResponse.json({ message: "Admin access required." }, { status: 403 });
    }
  }

  try {
    const result = await listProducts({
      page: Number(params.get("page") ?? 1),
      limit: params.get("limit") ? Number(params.get("limit")) : undefined,
      search: params.get("search") ?? undefined,
      category: params.get("category") ?? undefined,
      subCategory: params.get("subCategory") ?? undefined,
      sort: (params.get("sort") ?? "newest") as "newest" | "price-asc" | "price-desc" | "rating",
      includeInactive,
    });
    return NextResponse.json(result);
  } catch {
    return NextResponse.json({ message: "Products are unavailable right now." }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const session = await getCurrentUser();
  if (!session?.user) return NextResponse.json({ message: "Authentication required." }, { status: 401 });
  if (session.user.role !== "ADMIN") return NextResponse.json({ message: "Admin access required." }, { status: 403 });

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ message: "Malformed JSON body." }, { status: 400 });
  }

  const parsed = productSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { message: "Invalid product data.", fieldErrors: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  try {
    const product = await createProduct(parsed.data);
    return NextResponse.json(product, { status: 201 });
  } catch {
    return NextResponse.json({ message: "Could not create product." }, { status: 500 });
  }
}
