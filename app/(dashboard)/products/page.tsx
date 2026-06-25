import { ProductCrudPage } from "@/components/product-crud-page";
import { getProducts } from "@/lib/data";

export const dynamic = "force-dynamic";

export default async function ProductsPage() {
  const productsResult = await getProducts();

  return (
    <ProductCrudPage
      initialProducts={productsResult.data}
      isDatabaseBacked={productsResult.source === "database"}
    />
  );
}
