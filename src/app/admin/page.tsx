import type { Metadata } from "next";
import { AdminClient } from "@/components/admin/admin-client";

export const metadata: Metadata = {
  title: "Панель кондитера",
  description: "Демо-панель управления заказами, меню и аналитикой кондитерской СЛОЙ.",
  robots: { index: false, follow: false },
};

export default function AdminPage() {
  return <AdminClient />;
}
