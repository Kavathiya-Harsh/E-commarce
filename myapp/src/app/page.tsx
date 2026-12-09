import { HomePage } from "@/components/storefront";
import { listProducts } from "@/lib/services/product.service";

export const dynamic = "force-dynamic";

export default async function Home() {
  const { products } = await listProducts({ limit: 200 });
  return <HomePage initialProducts={products} />;
}
