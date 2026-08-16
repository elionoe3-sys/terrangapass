import { eq } from "drizzle-orm";
import { db } from "@/db";
import { users } from "@/db/schema";
import { setSessionCookie } from "@/lib/auth";
import { verifyPassword } from "@/lib/password";

export async function POST(req: Request) {
  let body: { email?: string; password?: string };
  try {
    body = await req.json();
  } catch {
    return Response.json({ ok: false, error: "Requête invalide." }, { status: 400 });
  }

  const email = (body.email ?? "").trim().toLowerCase();
  const password = body.password ?? "";

  if (!email || !password) {
    return Response.json({ ok: false, error: "Email et mot de passe requis." }, { status: 400 });
  }

  const user = await db.query.users.findFirst({ where: eq(users.email, email) });
  if (!user || !user.passwordHash || !user.passwordSalt) {
    return Response.json({ ok: false, error: "Identifiants incorrects." }, { status: 401 });
  }

  if (!verifyPassword(password, user.passwordSalt, user.passwordHash)) {
    return Response.json({ ok: false, error: "Identifiants incorrects." }, { status: 401 });
  }

  await setSessionCookie({
    uid: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
  });

  return Response.json({ ok: true, role: user.role, name: user.name });
}
