import { JournalContactView } from "@/components/editorial-pages";
import { listProducts } from "@/lib/services/product.service";

export const dynamic = "force-dynamic";

export default async function Contact() {
  const { products } = await listProducts({ limit: 200 });
  return <JournalContactView initialProducts={products} />;
}
