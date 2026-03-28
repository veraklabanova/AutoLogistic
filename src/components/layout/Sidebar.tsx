"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  ShoppingCart,
  Factory,
  Warehouse,
  FileText,
  Truck,
} from "lucide-react";
import { cn } from "@/lib/utils";

const links = [
  { href: "/dashboard", label: "PM Dashboard", icon: LayoutDashboard },
  { href: "/nakup", label: "Nákupní cockpit", icon: ShoppingCart },
  { href: "/vyroba", label: "Výroba / Hala", icon: Factory },
  { href: "/sklad", label: "Sklad", icon: Warehouse },
  { href: "/audit", label: "Audit Trail", icon: FileText },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="fixed left-0 top-0 z-40 h-screen w-64 bg-[#0f172a] text-white flex flex-col">
      <div className="flex items-center gap-3 px-6 py-5 border-b border-white/10">
        <div className="w-9 h-9 rounded-lg bg-blue-600 flex items-center justify-center">
          <Truck className="w-5 h-5" />
        </div>
        <div>
          <h1 className="text-base font-bold tracking-tight">AutoLogistic</h1>
          <p className="text-[11px] text-slate-400">Nadstavba ERP Helios</p>
        </div>
      </div>
      <nav className="flex-1 px-3 py-4 space-y-1">
        {links.map((link) => {
          const active = pathname.startsWith(link.href);
          return (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors",
                active
                  ? "bg-blue-600/20 text-blue-400"
                  : "text-slate-300 hover:bg-white/5 hover:text-white"
              )}
            >
              <link.icon className="w-[18px] h-[18px]" />
              {link.label}
            </Link>
          );
        })}
      </nav>
      <div className="px-4 py-4 border-t border-white/10">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-slate-600 flex items-center justify-center text-xs font-bold">
            IČ
          </div>
          <div>
            <p className="text-sm font-medium">Ing. Černý</p>
            <p className="text-xs text-slate-400">Projektový manažer</p>
          </div>
        </div>
      </div>
    </aside>
  );
}
