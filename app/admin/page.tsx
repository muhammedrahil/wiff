import type { Metadata } from "next";
import AdminConsole from "@/components/admin/AdminConsole";
import AdminLogin from "@/components/admin/AdminLogin";
import { adminConfigured, isAdminRequest } from "@/lib/admin/session";
import { getBundleContent } from "@/lib/bundle/collections";

export const metadata: Metadata = {
  title: "Admin",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  if (!(await isAdminRequest())) {
    return <AdminLogin configured={adminConfigured()} />;
  }
  return <AdminConsole initial={await getBundleContent()} />;
}
