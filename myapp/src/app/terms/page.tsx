import { TermsView } from "@/components/editorial-pages";
import { listProducts } from "@/lib/services/product.service";

export const dynamic = "force-dynamic";

export default async function Terms() {
  const { products } = await listProducts({ limit: 200 });
  return <TermsView initialProducts={products} />;
}
