import { createHmac, timingSafeEqual } from "crypto";
import { cookies } from "next/headers";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { users, type UserRole } from "@/db/schema";
import { hashPassword, newSalt, verifyPassword } from "@/lib/password";

/**
 * Authentification légère par session signée (cookie httpOnly).
 * L'architecture de rôles correspond 1:1 au modèle de rôles prévu
 * côté Supabase/RLS : super_admin, admin_tourisme, admin_frontiere,
 * admin_transport, prestataire.
 */

const COOKIE_NAME = "tp_session";
const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000;

function secret(): string {
  return process.env.AUTH_SECRET ?? "teranga-pass-dev-secret";
}

export { hashPassword, newSalt, verifyPassword };

type SessionPayload = {
  uid: number;
  email: string;
  name: string;
  role: UserRole;
  exp: number;
};

export function signSession(payload: Omit<SessionPayload, "exp">): string {
  const full: SessionPayload = { ...payload, exp: Date.now() + SESSION_TTL_MS };
  const data = Buffer.from(JSON.stringify(full)).toString("base64url");
  const sig = createHmac("sha256", secret()).update(data).digest("base64url");
  return `${data}.${sig}`;
}

export function verifySessionToken(token: string | undefined): SessionPayload | null {
  if (!token) return null;
  const [data, sig] = token.split(".");
  if (!data || !sig) return null;
  const expected = createHmac("sha256", secret()).update(data).digest("base64url");
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  try {
    const payload = JSON.parse(Buffer.from(data, "base64url").toString()) as SessionPayload;
    if (typeof payload.exp !== "number" || payload.exp < Date.now()) return null;
    return payload;
  } catch {
    return null;
  }
}

export async function getSession() {
  const token = (await cookies()).get(COOKIE_NAME)?.value;
  const payload = verifySessionToken(token);
  if (!payload) return null;
  const user = await db.query.users.findFirst({
    where: eq(users.id, payload.uid),
  });
  if (!user) return null;
  return {
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
    country: user.country,
  };
}

export async function setSessionCookie(payload: Omit<SessionPayload, "exp">) {
  (await cookies()).set(COOKIE_NAME, signSession(payload), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_TTL_MS / 1000,
  });
}

export async function clearSessionCookie() {
  (await cookies()).set(COOKIE_NAME, "", { httpOnly: true, path: "/", maxAge: 0 });
}

/* ---------------------------------------------------------------- */
/* Permissions par ressource                                         */
/* ---------------------------------------------------------------- */

export const ADMIN_RESOURCES = [
  "formalites",
  "frontieres",
  "transport",
  "etablissements",
  "prestations",
  "alertes",
  "updates",
] as const;

export type AdminResource = (typeof ADMIN_RESOURCES)[number];

const READ_PERMS: Record<AdminResource, UserRole[]> = {
  formalites: ["super_admin", "admin_tourisme"],
  frontieres: ["super_admin", "admin_frontiere"],
  transport: ["super_admin", "admin_transport"],
  etablissements: ["super_admin", "admin_tourisme", "prestataire"],
  prestations: ["super_admin", "admin_tourisme", "prestataire"],
  alertes: ["super_admin", "admin_frontiere"],
  updates: ["super_admin", "admin_tourisme", "admin_frontiere", "admin_transport"],
};

const WRITE_PERMS: Record<AdminResource, UserRole[]> = {
  formalites: ["super_admin", "admin_tourisme"],
  frontieres: ["super_admin", "admin_frontiere"],
  transport: ["super_admin", "admin_transport"],
  etablissements: ["super_admin", "admin_tourisme", "prestataire"],
  prestations: ["super_admin", "admin_tourisme", "prestataire"],
  alertes: ["super_admin", "admin_frontiere"],
  updates: ["super_admin", "admin_tourisme"],
};

export function canRead(role: UserRole, resource: AdminResource): boolean {
  return READ_PERMS[resource].includes(role);
}

export function canWrite(role: UserRole, resource: AdminResource): boolean {
  return WRITE_PERMS[resource].includes(role);
}

export function isAdminRole(role: UserRole | null | undefined): boolean {
  return Boolean(role && role !== "prestataire");
}
