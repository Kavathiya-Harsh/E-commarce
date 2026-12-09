import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth-helpers";
import { deleteProduct, getProduct, updateProduct } from "@/lib/services/product.service";
import { productSchema } from "@/lib/validations";

export async function GET(_: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  try {
    const product = await getProduct(id);
    return product ? NextResponse.json(product) : NextResponse.json({ message: "Product not found." }, { status: 404 });
  } catch {
    return NextResponse.json({ message: "Product not found." }, { status: 404 });
  }
}

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getCurrentUser();
  if (!session?.user) return NextResponse.json({ message: "Authentication required." }, { status: 401 });
  if (session.user.role !== "ADMIN") return NextResponse.json({ message: "Admin access required." }, { status: 403 });

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ message: "Malformed JSON body." }, { status: 400 });
  }

  const parsed = productSchema.partial().safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { message: "Invalid product data.", fieldErrors: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  const { id } = await params;
  try {
    const product = await updateProduct(id, parsed.data);
    return product ? NextResponse.json(product) : NextResponse.json({ message: "Product not found." }, { status: 404 });
  } catch {
    return NextResponse.json({ message: "Could not update product." }, { status: 500 });
  }
}

export async function DELETE(_: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getCurrentUser();
  if (!session?.user) return NextResponse.json({ message: "Authentication required." }, { status: 401 });
  if (session.user.role !== "ADMIN") return NextResponse.json({ message: "Admin access required." }, { status: 403 });

  const { id } = await params;
  try {
    const deleted = await deleteProduct(id);
    return deleted ? NextResponse.json({ deleted: true }) : NextResponse.json({ message: "Product not found." }, { status: 404 });
  } catch {
    return NextResponse.json({ message: "Could not delete product." }, { status: 500 });
  }
}
