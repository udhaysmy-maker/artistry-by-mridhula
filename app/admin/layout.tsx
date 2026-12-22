import { AdminNav } from "@/components/admin/AdminNav";
import { requireAdmin } from "@/lib/admin/auth";

export const metadata = {
  title: { default: "Admin — Artistry by Mridhula", template: "%s — Admin" },
  robots: { index: false, follow: false },
};

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Defence in depth: proxy.ts already gates /admin/*, this re-checks the
  // session + ADMIN_EMAILS allowlist at render time.
  await requireAdmin();

  return (
    // Fixed overlay covers the entire viewport, hiding the public Header/Footer
    <div className="fixed inset-0 z-50 flex bg-background">
      <AdminNav />
      <main className="flex-1 overflow-y-auto pt-14 lg:pt-0">
        <div className="p-4 lg:p-8">{children}</div>
      </main>
    </div>
  );
}
