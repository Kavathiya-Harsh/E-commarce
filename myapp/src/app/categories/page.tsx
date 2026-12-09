import { CollectionsView } from "@/components/editorial-pages";
import { listProducts } from "@/lib/services/product.service";

export const dynamic = "force-dynamic";

export default async function Categories() {
  const { products } = await listProducts({ limit: 200 });
  return <CollectionsView initialProducts={products} />;
}
