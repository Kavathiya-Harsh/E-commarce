import { AboutView } from "@/components/editorial-pages";
import { listProducts } from "@/lib/services/product.service";

export const dynamic = "force-dynamic";

export default async function About() {
  const { products } = await listProducts({ limit: 200 });
  return <AboutView initialProducts={products} />;
}
