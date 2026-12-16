import type { Metadata } from "next";
import { OrderDetails } from "@/components/order/order-details";

function decodeOrderId(id: string): string {
  try {
    return decodeURIComponent(id);
  } catch {
    return id;
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  return {
    title: `Заказ ${decodeOrderId(id)}`,
    description: "Статус, состав и детали доставки заказа кондитерской СЛОЙ.",
    robots: { index: false, follow: false },
  };
}

export default async function OrderPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <OrderDetails orderId={id} />;
}
