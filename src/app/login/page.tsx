import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { BrandMark, Card } from "@/components/ui";
import { LoginForm } from "@/components/admin/login-form";

export const dynamic = "force-dynamic";

export default async function LoginPage() {
  const session = await getSession();
  if (session) redirect("/admin");

  return (
    <div className="bg-pattern-diamond-light flex min-h-[70vh] items-center justify-center px-4 py-16">
      <div className="w-full max-w-md">
        <div className="mb-6 flex flex-col items-center text-center">
          <BrandMark size={52} />
          <h1 className="mt-4 font-display text-2xl font-semibold text-forest-950">
            Espace administrateur
          </h1>
          <p className="mt-1.5 max-w-xs text-sm text-forest-600">
            Connectez-vous avec un compte de démonstration pour gérer la plateforme
            Sénégal–Gambie.
          </p>
        </div>
        <Card className="p-6 sm:p-8">
          <LoginForm />
        </Card>
        <p className="mt-5 text-center text-xs leading-relaxed text-forest-500">
          Les rôles déterminent les modules accessibles : super admin, admin tourisme, admin
          frontière, admin transport et prestataire (fiches propres uniquement).
        </p>
      </div>
    </div>
  );
}
