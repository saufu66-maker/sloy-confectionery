import { Suspense } from "react";
import type { Metadata } from "next";
import { OrderDetails, OrderSkeleton } from "@/components/order/order-details";

export const metadata: Metadata = {
  title: "Ваш заказ",
  description: "Статус, состав и детали доставки заказа кондитерской СЛОЙ.",
  robots: { index: false, follow: false },
};

export default function OrderPage() {
  // Номер заказа передаётся в query-параметре ?id=…: так страница остаётся
  // статической и работает на GitHub Pages без серверного роутинга.
  return (
    <Suspense fallback={<OrderSkeleton />}>
      <OrderDetails />
    </Suspense>
  );
}
