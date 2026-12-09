import { notFound } from "next/navigation";
import { ProductDetailPage } from "@/components/storefront";
import { getProduct, listProducts } from "@/lib/services/product.service";

export const dynamic = "force-dynamic";

export default async function ProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const product = await getProduct(id);
  if (!product) notFound();

  const { products } = await listProducts({ category: product.category, limit: 8 });
  const related = products.filter((item) => item._id !== product._id).slice(0, 4);

  return <ProductDetailPage product={product} related={related} />;
}
