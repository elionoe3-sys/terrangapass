import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import { canRead, getSession } from "@/lib/auth";
import { ADMIN_RESOURCE_CONFIGS, RESOURCE_ORDER } from "@/lib/admin-config";
import { AdminShell } from "@/components/admin/admin-shell";

export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: ReactNode }) {
  const session = await getSession();
  if (!session) redirect("/login?next=/admin");

  const navItems = [
    { href: "/admin", label: "Vue générale", emoji: "📊" },
    ...RESOURCE_ORDER.filter((r) => canRead(session.role, r)).map((r) => ({
      href: `/admin/${r}`,
      label: ADMIN_RESOURCE_CONFIGS[r].label,
      emoji: ADMIN_RESOURCE_CONFIGS[r].emoji,
    })),
  ];

  return (
    <AdminShell
      user={{
        id: session.id,
        name: session.name,
        email: session.email,
        role: session.role,
        country: session.country,
      }}
      navItems={navItems}
    >
      {children}
    </AdminShell>
  );
}
