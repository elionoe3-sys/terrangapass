"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { ROLE_LABELS } from "@/lib/utils";
import { BrandMark } from "@/components/ui";

export type AdminUser = {
  id: number;
  name: string;
  email: string;
  role: string;
  country: string | null;
};

export type AdminNavItem = { href: string; label: string; emoji: string };

export function AdminShell({
  user,
  navItems,
  children,
}: {
  user: AdminUser;
  navItems: AdminNavItem[];
  children: ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [loggingOut, setLoggingOut] = useState(false);

  async function logout() {
    setLoggingOut(true);
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
    router.refresh();
  }

  return (
    <div className="mx-auto flex min-h-screen max-w-7xl gap-6 px-4 pt-6 sm:px-6">
      {/* Sidebar desktop */}
      <aside className="sticky top-20 hidden h-[calc(100vh-6rem)] w-64 shrink-0 flex-col rounded-3xl border border-forest-900/8 bg-white shadow-soft lg:flex">
        <div className="border-b border-forest-900/6 p-5">
          <div className="flex items-center gap-2.5">
            <BrandMark size={32} />
            <div className="leading-none">
              <p className="font-display text-sm font-semibold text-forest-950">
                Teranga <span className="text-gold-500">Pass</span>
              </p>
              <p className="mt-0.5 text-[10px] font-bold tracking-wide text-forest-500 uppercase">
                Espace administrateur
              </p>
            </div>
          </div>
        </div>
        <nav className="flex-1 space-y-1 overflow-y-auto p-3" aria-label="Navigation administrateur">
          {navItems.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-colors",
                  active
                    ? "bg-forest-900 text-white shadow-soft"
                    : "text-forest-700 hover:bg-forest-900/5"
                )}
              >
                <span>{item.emoji}</span>
                {item.label}
              </Link>
            );
          })}
        </nav>
        <div className="border-t border-forest-900/6 p-4">
          <div className="rounded-2xl bg-sand-50 px-4 py-3">
            <p className="text-sm font-bold text-forest-950">{user.name}</p>
            <p className="truncate text-[11px] text-forest-600">{user.email}</p>
            <span className="mt-2 inline-block rounded-full bg-forest-900 px-2.5 py-1 text-[10px] font-bold text-gold-300">
              {ROLE_LABELS[user.role] ?? user.role}
            </span>
          </div>
          <div className="mt-3 flex gap-2">
            <Link
              href="/"
              className="flex-1 rounded-xl border border-forest-900/12 px-3 py-2 text-center text-xs font-bold text-forest-800 hover:bg-forest-900/5"
            >
              Voir le site
            </Link>
            <button
              type="button"
              onClick={logout}
              disabled={loggingOut}
              className="flex-1 rounded-xl border border-coral-200 px-3 py-2 text-xs font-bold text-coral-700 hover:bg-coral-50 disabled:opacity-50"
            >
              {loggingOut ? "…" : "Déconnexion"}
            </button>
          </div>
        </div>
      </aside>

      {/* Contenu */}
      <div className="min-w-0 flex-1">
        {/* Barre mobile */}
        <div className="mb-5 flex items-center justify-between gap-3 lg:hidden">
          <div className="flex items-center gap-2">
            <BrandMark size={30} />
            <p className="text-sm font-bold text-forest-950">
              Espace admin · {ROLE_LABELS[user.role] ?? user.role}
            </p>
          </div>
          <button
            type="button"
            onClick={logout}
            className="rounded-full border border-coral-200 px-3 py-1.5 text-xs font-bold text-coral-700"
          >
            Déconnexion
          </button>
        </div>
        <nav
          className="mb-6 flex gap-2 overflow-x-auto pb-1 lg:hidden"
          aria-label="Navigation administrateur mobile"
        >
          {navItems.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "rounded-full px-4 py-2 text-xs font-bold whitespace-nowrap",
                  active ? "bg-forest-900 text-white" : "border border-forest-900/12 bg-white text-forest-800"
                )}
              >
                {item.emoji} {item.label}
              </Link>
            );
          })}
        </nav>
        {children}
      </div>
    </div>
  );
}
