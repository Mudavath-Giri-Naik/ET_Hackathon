"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Bot,
  Gauge,
  LayoutDashboard,
  LogOut,
  Map,
  Network,
  ShieldAlert,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";

const navItems = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
  { href: "/dashboard/risk-analyzer", label: "Risk Analyzer", icon: Gauge },
  { href: "/dashboard/fraud-graph", label: "Fraud Graph", icon: Network },
  { href: "/dashboard/chatbot", label: "Citizen Chatbot", icon: Bot },
  { href: "/dashboard/crime-map", label: "Crime Map", icon: Map },
];

export function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();

  async function logout() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  }

  return (
    <aside className="flex min-h-screen w-full flex-col border-r border-white/10 bg-black/30 p-4 md:w-72">
      <Link href="/dashboard" className="mb-8 flex items-center gap-3">
        <span className="grid size-10 place-items-center rounded-lg bg-cyan-400 text-slate-950">
          <ShieldAlert className="size-5" />
        </span>
        <span>
          <span className="block text-sm font-bold text-white">Public Safety AI</span>
          <span className="text-xs text-slate-400">ET Hackathon 2026</span>
        </span>
      </Link>

      <nav className="grid gap-1">
        {navItems.map((item) => {
          const isActive =
            pathname === item.href ||
            (item.href !== "/dashboard" && pathname.startsWith(item.href));
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium text-slate-300 transition hover:bg-white/10 hover:text-white",
                isActive && "bg-white/10 text-white",
              )}
            >
              <Icon className="size-4" />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto rounded-lg border border-white/10 bg-white/[0.04] p-3 text-xs text-slate-400">
        <p className="mb-3">
          Prototype intelligence layer for real-time cyber-fraud prevention.
        </p>
        <Button className="w-full" variant="secondary" size="sm" onClick={logout}>
          <LogOut className="size-4" />
          Sign out
        </Button>
      </div>
    </aside>
  );
}
