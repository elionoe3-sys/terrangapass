import { notFound, redirect } from "next/navigation";
import { ADMIN_RESOURCES, canRead, canWrite, getSession, type AdminResource } from "@/lib/auth";
import { ADMIN_RESOURCE_CONFIGS } from "@/lib/admin-config";
import { ResourceManager } from "@/components/admin/resource-manager";

export const dynamic = "force-dynamic";

export default async function AdminResourcePage({
  params,
}: {
  params: Promise<{ resource: string }>;
}) {
  const { resource } = await params;
  if (!ADMIN_RESOURCES.includes(resource as AdminResource)) notFound();

  const session = await getSession();
  if (!session) redirect(`/login?next=/admin/${resource}`);
  if (!canRead(session.role, resource as AdminResource)) redirect("/admin");

  const config = ADMIN_RESOURCE_CONFIGS[resource as AdminResource];
  return (
    <div className="pb-12">
      <ResourceManager
        resource={resource}
        config={config}
        readOnly={!canWrite(session.role, resource as AdminResource)}
      />
    </div>
  );
}
