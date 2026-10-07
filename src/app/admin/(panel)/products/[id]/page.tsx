import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/admin/dal";
import { getAdminProduct, listAdminCollections } from "@/lib/admin/catalogue";
import { BackLink, PageTitle } from "../../ui";
import { DeleteProductButton, ProductForm } from "../product-form";

export default async function EditProductPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ created?: string }>;
}) {
  await requireAdmin();
  const [{ id }, { created }] = await Promise.all([params, searchParams]);
  const [product, collections] = await Promise.all([getAdminProduct(id), listAdminCollections()]);
  if (!product) notFound();
  const collection = collections.find((c) => c.id === product.collectionId);

  return (
    <>
      <BackLink href="/admin/products">ALL PRODUCTS</BackLink>
      <div className="mt-8">
        <PageTitle
          eyebrow={product.collectionName.toUpperCase() || "CATALOGUE"}
          title={product.name}
          action={
            product.available && collection ? (
              <Link
                href={`/collections/${collection.slug}/${product.slug}`}
                target="_blank"
                className="text-[10px] tracking-[0.26em] text-ink/60 hover:text-ink"
              >
                VIEW ON SITE ↗
              </Link>
            ) : undefined
          }
        />
      </div>

      <ProductForm
        product={product}
        collections={collections.map(({ id: cid, name }) => ({ id: cid, name }))}
        justCreated={created === "1"}
      />

      <div className="mt-16 border-t border-ink/10 pt-8">
        <DeleteProductButton id={product.id} />
      </div>
    </>
  );
}
