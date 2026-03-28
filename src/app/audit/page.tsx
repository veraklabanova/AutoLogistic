"use client";

import { useState } from "react";
import {
  FileText,
  Download,
  Filter,
  Search,
  Clock,
  User,
  ArrowRight,
} from "lucide-react";
import { auditLog } from "@/lib/data";
import { cn, formatDateTime } from "@/lib/utils";
import type { UserRole } from "@/lib/types";

const roleColors: Record<UserRole, string> = {
  PM: "bg-blue-100 text-blue-700",
  NAKUP: "bg-emerald-100 text-emerald-700",
  VYROBA: "bg-orange-100 text-orange-700",
  SKLAD: "bg-purple-100 text-purple-700",
  ADMIN: "bg-slate-200 text-slate-600",
};

const roleLabels: Record<UserRole, string> = {
  PM: "PM",
  NAKUP: "Nákup",
  VYROBA: "Výroba",
  SKLAD: "Sklad",
  ADMIN: "Systém",
};

const actionLabels: Record<string, string> = {
  PRIORITY_CHANGE: "Změna priority",
  PO_CREATED: "Nová objednávka",
  DISCREPANCY: "Hlášení nesouladu",
  AUTO_QUARANTINE: "Automatická karanténa",
  REALLOC: "Přepočet alokací",
  OVERRIDE: "Manuální override",
  SYNC: "Synchronizace Helios",
  DISCREPANCY_RESOLVED: "Vyřešení nesouladu",
};

export default function AuditPage() {
  const [filterRole, setFilterRole] = useState<string>("all");
  const [search, setSearch] = useState("");

  const filtered = auditLog
    .filter((entry) => {
      if (filterRole !== "all" && entry.role !== filterRole) return false;
      if (
        search &&
        !entry.details.toLowerCase().includes(search.toLowerCase()) &&
        !entry.entityId.toLowerCase().includes(search.toLowerCase()) &&
        !entry.user.toLowerCase().includes(search.toLowerCase())
      )
        return false;
      return true;
    })
    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

  function exportCSV() {
    const header = "Čas;Uživatel;Role;Akce;Entita;ID;Detail";
    const rows = filtered.map(
      (e) =>
        `${formatDateTime(e.timestamp)};${e.user};${e.role};${actionLabels[e.action] || e.action};${e.entity};${e.entityId};${e.details}`
    );
    const csv = [header, ...rows].join("\n");
    const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `audit_log_${new Date().toISOString().split("T")[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div>
      <div className="mb-6 flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <FileText className="w-6 h-6 text-blue-600" />
            Audit Trail
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Historie změn pro IATF 16949 audit
          </p>
        </div>
        <button
          onClick={exportCSV}
          className="bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium px-4 py-2.5 rounded-lg flex items-center gap-2 transition-colors"
        >
          <Download className="w-4 h-4" />
          Export CSV
        </button>
      </div>

      <div className="bg-white rounded-xl border border-slate-200">
        <div className="px-5 py-4 border-b border-slate-100 flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Hledat v historii..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
            />
          </div>
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-slate-400" />
            {["all", "PM", "NAKUP", "VYROBA", "SKLAD", "ADMIN"].map((r) => (
              <button
                key={r}
                onClick={() => setFilterRole(r)}
                className={cn(
                  "px-3 py-1.5 text-xs font-medium rounded-lg transition-colors",
                  filterRole === r
                    ? "bg-blue-600 text-white"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                )}
              >
                {r === "all" ? "Vše" : roleLabels[r as UserRole] || r}
              </button>
            ))}
          </div>
        </div>

        <div className="divide-y divide-slate-100">
          {filtered.map((entry) => (
            <div key={entry.id} className="px-5 py-3.5 hover:bg-slate-50 transition-colors">
              <div className="flex items-center gap-3">
                <div className="text-xs text-slate-400 w-36 shrink-0 flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  {formatDateTime(entry.timestamp)}
                </div>
                <div className="flex items-center gap-2 w-32 shrink-0">
                  <User className="w-3.5 h-3.5 text-slate-400" />
                  <span className="text-sm font-medium truncate">{entry.user}</span>
                </div>
                <span className={cn("text-[10px] px-2 py-0.5 rounded-full font-semibold shrink-0 uppercase", roleColors[entry.role])}>
                  {roleLabels[entry.role]}
                </span>
                <span className="text-xs px-2 py-0.5 bg-slate-100 rounded text-slate-600 shrink-0">
                  {actionLabels[entry.action] || entry.action}
                </span>
                <span className="text-xs text-slate-400 shrink-0 flex items-center gap-1">
                  <ArrowRight className="w-3 h-3" />
                  {entry.entity} {entry.entityId}
                </span>
              </div>
              <p className="text-sm text-slate-600 mt-1.5 ml-[148px]">{entry.details}</p>
            </div>
          ))}
        </div>

        {filtered.length === 0 && (
          <div className="py-12 text-center text-sm text-slate-400">
            Žádné záznamy neodpovídají filtru
          </div>
        )}

        <div className="px-5 py-3 border-t border-slate-100 text-xs text-slate-400 text-right">
          Zobrazeno {filtered.length} z {auditLog.length} záznamů
        </div>
      </div>
    </div>
  );
}
