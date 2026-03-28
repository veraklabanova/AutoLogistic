"use client";

import { useState } from "react";
import {
  Warehouse,
  ShieldAlert,
  CheckCircle2,
  XCircle,
  Clock,
  Package,
  User,
} from "lucide-react";
import { discrepancies, batches, getMaterial } from "@/lib/data";
import { cn, formatDateTime } from "@/lib/utils";
import type { DiscrepancyReport } from "@/lib/types";

export default function SkladPage() {
  const [reports, setReports] = useState<DiscrepancyReport[]>(discrepancies);
  const [actionResult, setActionResult] = useState<{ id: string; action: string } | null>(null);

  const openReports = reports.filter((r) => r.status === "OPEN");
  const resolvedReports = reports.filter((r) => r.status !== "OPEN");

  function handleAction(id: string, action: "CONFIRMED" | "REJECTED") {
    setReports((prev) =>
      prev.map((r) =>
        r.id === id
          ? { ...r, status: action, resolvedBy: "Skladník K.", resolvedAt: new Date().toISOString() }
          : r
      )
    );
    setActionResult({ id, action: action === "CONFIRMED" ? "Potvrzeno" : "Zamítnuto" });
    setTimeout(() => setActionResult(null), 3000);
  }

  const quarantinedBatches = batches.filter((b) => b.status === "KARANTENA");

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <Warehouse className="w-6 h-6 text-blue-600" />
          Sklad
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          Fronta nesouladů k vyřešení a virtuální karanténa
        </p>
      </div>

      {actionResult && (
        <div className="mb-4 px-4 py-3 bg-green-50 border border-green-200 rounded-lg text-sm text-green-700 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" />
          Hlášení {actionResult.id}: {actionResult.action} · Opravná inventura vygenerována pro Helios
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        <div className="bg-white rounded-xl border border-slate-200 p-4 flex items-center gap-4">
          <div className="w-10 h-10 rounded-lg bg-amber-100 flex items-center justify-center">
            <Clock className="w-5 h-5 text-amber-600" />
          </div>
          <div>
            <p className="text-xl font-bold">{openReports.length}</p>
            <p className="text-xs text-slate-500">Otevřených hlášení</p>
          </div>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-4 flex items-center gap-4">
          <div className="w-10 h-10 rounded-lg bg-purple-100 flex items-center justify-center">
            <ShieldAlert className="w-5 h-5 text-purple-600" />
          </div>
          <div>
            <p className="text-xl font-bold">{quarantinedBatches.length}</p>
            <p className="text-xs text-slate-500">Šarží v karanténě</p>
          </div>
        </div>
      </div>

      {/* Open reports */}
      <div className="bg-white rounded-xl border border-slate-200 mb-6">
        <div className="px-5 py-4 border-b border-slate-100">
          <h2 className="text-sm font-semibold text-slate-700 flex items-center gap-2">
            <Clock className="w-4 h-4 text-amber-500" />
            Otevřená hlášení k vyřešení
          </h2>
        </div>
        {openReports.length === 0 ? (
          <div className="py-12 text-center text-sm text-slate-400">
            <CheckCircle2 className="w-8 h-8 mx-auto mb-2 text-green-400" />
            Žádné otevřené hlášení
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {openReports.map((report) => {
              const batch = batches.find((b) => b.id === report.batchId);
              const mat = getMaterial(report.materialId);
              return (
                <div key={report.id} className="px-5 py-4">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-xs px-2 py-0.5 bg-amber-100 text-amber-700 rounded-full font-medium">
                          {report.id}
                        </span>
                        <span className="text-xs text-slate-400">{formatDateTime(report.reportedAt)}</span>
                      </div>
                      <p className="font-semibold text-sm">
                        {mat?.code} — {mat?.name}
                      </p>
                      <p className="text-xs text-slate-500 mt-0.5 flex items-center gap-1">
                        <Package className="w-3 h-3" />
                        Šarže: {batch?.batchNumber} · Lokace: {batch?.location} · {batch?.quantity} {mat?.unit}
                      </p>
                      <p className="text-sm mt-2 text-slate-700 bg-slate-50 px-3 py-2 rounded-lg">
                        {report.reason}
                      </p>
                      <p className="text-xs text-slate-400 mt-2 flex items-center gap-1">
                        <User className="w-3 h-3" />
                        Nahlásil: {report.reportedBy}
                      </p>
                    </div>
                    <div className="flex flex-col gap-2 shrink-0">
                      <button
                        onClick={() => handleAction(report.id, "CONFIRMED")}
                        className="bg-green-600 hover:bg-green-700 text-white text-xs font-medium px-4 py-2 rounded-lg flex items-center gap-1.5 transition-colors"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Potvrdit
                      </button>
                      <button
                        onClick={() => handleAction(report.id, "REJECTED")}
                        className="bg-slate-200 hover:bg-slate-300 text-slate-700 text-xs font-medium px-4 py-2 rounded-lg flex items-center gap-1.5 transition-colors"
                      >
                        <XCircle className="w-3.5 h-3.5" />
                        Zamítnout
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Quarantined batches */}
      <div className="bg-white rounded-xl border border-slate-200 mb-6">
        <div className="px-5 py-4 border-b border-slate-100">
          <h2 className="text-sm font-semibold text-slate-700 flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 text-purple-500" />
            Virtuální karanténa
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100 text-xs text-slate-400 uppercase tracking-wider">
                <th className="text-left px-5 py-3 font-medium">Šarže</th>
                <th className="text-left px-5 py-3 font-medium">Materiál</th>
                <th className="text-right px-5 py-3 font-medium">Množství</th>
                <th className="text-left px-5 py-3 font-medium">Lokace</th>
                <th className="text-left px-5 py-3 font-medium">Důvod</th>
                <th className="text-left px-5 py-3 font-medium">Nahlášeno</th>
              </tr>
            </thead>
            <tbody>
              {quarantinedBatches.map((b) => {
                const mat = getMaterial(b.materialId);
                return (
                  <tr key={b.id} className="border-b border-slate-50 hover:bg-purple-50/30 transition-colors">
                    <td className="px-5 py-3 font-mono text-xs font-semibold">{b.batchNumber}</td>
                    <td className="px-5 py-3">
                      <p className="font-medium">{mat?.code}</p>
                      <p className="text-xs text-slate-400">{mat?.name}</p>
                    </td>
                    <td className="text-right px-5 py-3">{b.quantity} {mat?.unit}</td>
                    <td className="px-5 py-3 text-xs">{b.location}</td>
                    <td className="px-5 py-3 text-xs text-slate-600 max-w-xs">{b.quarantineReason}</td>
                    <td className="px-5 py-3 text-xs text-slate-400">
                      {b.reportedAt ? formatDateTime(b.reportedAt) : "—"}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Resolved reports */}
      {resolvedReports.length > 0 && (
        <div className="bg-white rounded-xl border border-slate-200">
          <div className="px-5 py-4 border-b border-slate-100">
            <h2 className="text-sm font-semibold text-slate-700">Vyřešená hlášení</h2>
          </div>
          <div className="divide-y divide-slate-100">
            {resolvedReports.map((report) => {
              const mat = getMaterial(report.materialId);
              return (
                <div key={report.id} className="px-5 py-3 flex items-center gap-3">
                  {report.status === "CONFIRMED" ? (
                    <CheckCircle2 className="w-4 h-4 text-green-500 shrink-0" />
                  ) : (
                    <XCircle className="w-4 h-4 text-slate-400 shrink-0" />
                  )}
                  <div className="flex-1">
                    <p className="text-sm">
                      <span className="font-medium">{report.id}</span> · {mat?.code} — {report.reason}
                    </p>
                    <p className="text-xs text-slate-400">
                      {report.status === "CONFIRMED" ? "Potvrzeno" : "Zamítnuto"} · {report.resolvedBy} · {report.resolvedAt ? formatDateTime(report.resolvedAt) : ""}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
