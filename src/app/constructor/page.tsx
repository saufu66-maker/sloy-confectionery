import type { Metadata } from "next";
import { absoluteUrl } from "@/lib/site";
import { ConstructorClient } from "@/components/constructor/constructor-client";

export const metadata: Metadata = {
  title: "Конструктор торта",
  description:
    "Соберите свой торт в 3D-конструкторе СЛОЙ: размер и ярусы, бисквит, начинка, крем, покрытие, декор, надпись и свечи. Цена пересчитывается сразу.",
  alternates: { canonical: absoluteUrl("/constructor") },
};

export default function ConstructorPage() {
  return <ConstructorClient />;
}
