import { ProductsPage } from "@/components/storefront";
import { listProducts } from "@/lib/services/product.service";

export const dynamic = "force-dynamic";

export default async function Products() {
  const { products } = await listProducts({ limit: 200 });
  return <ProductsPage initialProducts={products} />;
}
