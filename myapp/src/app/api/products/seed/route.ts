import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth-helpers";
import { seedCatalog } from "@/lib/services/product.service";

export async function POST() {
  const session = await getCurrentUser();
  if (!session?.user) return NextResponse.json({ message: "Authentication required." }, { status: 401 });
  if (session.user.role !== "ADMIN") return NextResponse.json({ message: "Admin access required." }, { status: 403 });

  try {
    const result = await seedCatalog(false);
    return NextResponse.json(result);
  } catch {
    return NextResponse.json({ message: "Could not seed catalog." }, { status: 500 });
  }
}
