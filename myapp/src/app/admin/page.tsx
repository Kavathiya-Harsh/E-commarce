import { AdminInventory } from "@/components/admin-inventory";
import { requireAdmin } from "@/lib/auth-helpers";
import { listProducts } from "@/lib/services/product.service";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const session = await requireAdmin();
  const { products } = await listProducts({ limit: 200, includeInactive: true });

  return (
    <AdminInventory
      initialProducts={products}
      adminName={session.user.name || "NOVA Admin"}
      adminEmail={session.user.email || ""}
    />
  );
}
