import { Suspense } from "react";
import type { Metadata } from "next";
import { absoluteUrl } from "@/lib/site";
import { CatalogClient, CatalogGridSkeleton } from "@/components/catalog/catalog-client";

export const metadata: Metadata = {
  title: "Каталог тортов",
  description:
    "Фирменные торты кондитерской СЛОЙ: свадебные, детские, корпоративные и минималистичные. Фильтры по поводу, вкусу, размеру и цене. Любой торт можно изменить в конструкторе.",
  alternates: { canonical: absoluteUrl("/catalog") },
};

export default function CatalogPage() {
  return (
    <Suspense fallback={<CatalogGridSkeleton />}>
      <CatalogClient />
    </Suspense>
  );
}
