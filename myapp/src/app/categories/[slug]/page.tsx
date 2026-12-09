import { ProductsPage } from "@/components/storefront";
import { listProducts } from "@/lib/services/product.service";

export const dynamic = "force-dynamic";

export default async function Category({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const normalizedCategory = slug.charAt(0).toUpperCase() + slug.slice(1).toLowerCase();
  const { products } = await listProducts({ limit: 200 });
  return <ProductsPage initialProducts={products} initialCategory={normalizedCategory} />;
}
