"use client";

import { useState } from "react";
import {
  ShoppingCart,
  Filter,
  Search,
  ArrowUpDown,
  ExternalLink,
  AlertCircle,
  Clock,
  CheckCircle2,
} from "lucide-react";
import {
  orders,
  materials,
  purchaseOrders,
  suppliers,
  getMaterial,
  getSupplier,
  batches,
} from "@/lib/data";
import { cn, formatDate, daysUntil } from "@/lib/utils";
import type { MaterialStatus } from "@/lib/types";

interface ShortageItem {
  materialId: string;
  materialName: string;
  materialCode: string;
  unit: string;
  totalNeeded: number;
  available: number;
  deficit: number;
  highestPriority: number;
  ordersAffected: string[];
  poStatus: string;
  eta: string | null;
  status: MaterialStatus;
  supplierName: string;
}

function computeShortageList(): ShortageItem[] {
  const map = new Map<string, ShortageItem>();

  for (const order of orders) {
    for (const om of order.materials) {
      if (om.status === "POKRYTO") continue;

      const mat = getMaterial(om.materialId);
      if (!mat) continue;

      const existing = map.get(om.materialId);
      const availableQty = batches
        .filter((b) => b.materialId === om.materialId && b.status === "POKRYTO")
        .reduce((sum, b) => sum + b.quantity, 0);

      const po = purchaseOrders.find(
        (p) => p.materialId === om.materialId && p.status !== "DELIVERED"
      );
      const supplier = getSupplier(mat.supplierId);

      if (existing) {
        existing.totalNeeded += om.requiredQuantity;
        existing.deficit = Math.max(0, existing.totalNeeded - existing.available);
        existing.highestPriority = Math.min(existing.highestPriority, order.priority);
        existing.ordersAffected.push(order.orderNumber);
      } else {
        map.set(om.materialId, {
          materialId: om.materialId,
          materialName: mat.name,
          materialCode: mat.code,
          unit: mat.unit,
          totalNeeded: om.requiredQuantity,
          available: availableQty,
          deficit: Math.max(0, om.requiredQuantity - availableQty),
          highestPriority: order.priority,
          ordersAffected: [order.orderNumber],
          poStatus: po ? (po.status === "LATE" ? "ZPOŽDĚNÍ" : "AKTIVNÍ") : "ŽÁDNÁ",
          eta: po?.expectedDelivery ?? null,
          status: om.status,
          supplierName: supplier?.name ?? "—",
        });
      }
    }
  }

  return Array.from(map.values()).sort((a, b) => a.highestPriority - b.highestPriority);
}

export default function NakupPage() {
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [search, setSearch] = useState("");

  const shortageList = computeShortageList();

  const filtered = shortageList.filter((item) => {
    if (filterStatus !== "all" && item.status !== filterStatus) return false;
    if (search && !item.materialName.toLowerCase().includes(search.toLowerCase()) && !item.materialCode.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  const totalDeficit = shortageList.reduce((sum, i) => sum + i.deficit, 0);
  const withPO = shortageList.filter((i) => i.poStatus !== "ŽÁDNÁ").length;
  const latePO = shortageList.filter((i) => i.poStatus === "ZPOŽDĚNÍ").length;

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <ShoppingCart className="w-6 h-6 text-blue-600" />
          Nákupní cockpit
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          Shortage List seřazený podle priorit PM
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="bg-white rounded-xl border border-slate-200 p-4 flex items-center gap-4">
          <div className="w-10 h-10 rounded-lg bg-red-100 flex items-center justify-center">
            <AlertCircle className="w-5 h-5 text-red-600" />
          </div>
          <div>
            <p className="text-xl font-bold">{shortageList.length}</p>
            <p className="text-xs text-slate-500">Materiálů s deficitem</p>
          </div>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-4 flex items-center gap-4">
          <div className="w-10 h-10 rounded-lg bg-amber-100 flex items-center justify-center">
            <Clock className="w-5 h-5 text-amber-600" />
          </div>
          <div>
            <p className="text-xl font-bold">{withPO} <span className="text-sm font-normal text-red-500">{latePO > 0 && `(${latePO} zpoždění)`}</span></p>
            <p className="text-xs text-slate-500">S aktivní objednávkou</p>
          </div>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-4 flex items-center gap-4">
          <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center">
            <ShoppingCart className="w-5 h-5 text-blue-600" />
          </div>
          <div>
            <p className="text-xl font-bold">{shortageList.filter((i) => i.poStatus === "ŽÁDNÁ").length}</p>
            <p className="text-xs text-slate-500">Bez objednávky – nutná akce</p>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200">
        <div className="px-5 py-4 border-b border-slate-100 flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Hledat materiál..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
            />
          </div>
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-slate-400" />
            {["all", "CHYBI", "OBJEDNANO", "KARANTENA"].map((s) => (
              <button
                key={s}
                onClick={() => setFilterStatus(s)}
                className={cn(
                  "px-3 py-1.5 text-xs font-medium rounded-lg transition-colors",
                  filterStatus === s
                    ? "bg-blue-600 text-white"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                )}
              >
                {s === "all" ? "Vše" : s === "CHYBI" ? "Chybí" : s === "OBJEDNANO" ? "Objednáno" : "Karanténa"}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100 text-xs text-slate-400 uppercase tracking-wider">
                <th className="text-left px-5 py-3 font-medium">Priorita</th>
                <th className="text-left px-5 py-3 font-medium">Materiál</th>
                <th className="text-right px-5 py-3 font-medium">Potřeba</th>
                <th className="text-right px-5 py-3 font-medium">Skladem</th>
                <th className="text-right px-5 py-3 font-medium">Deficit</th>
                <th className="text-center px-5 py-3 font-medium">Stav</th>
                <th className="text-left px-5 py-3 font-medium">Dodavatel</th>
                <th className="text-center px-5 py-3 font-medium">PO</th>
                <th className="text-left px-5 py-3 font-medium">ETA</th>
                <th className="text-left px-5 py-3 font-medium">Zakázky</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((item) => (
                <tr key={item.materialId} className="border-b border-slate-50 hover:bg-slate-50 transition-colors">
                  <td className="px-5 py-3">
                    <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-slate-100 text-xs font-bold text-slate-700">
                      {item.highestPriority}
                    </span>
                  </td>
                  <td className="px-5 py-3">
                    <p className="font-semibold">{item.materialCode}</p>
                    <p className="text-xs text-slate-400">{item.materialName}</p>
                  </td>
                  <td className="text-right px-5 py-3 font-medium">{item.totalNeeded} {item.unit}</td>
                  <td className="text-right px-5 py-3">{item.available} {item.unit}</td>
                  <td className="text-right px-5 py-3">
                    <span className="text-red-600 font-bold">{item.deficit} {item.unit}</span>
                  </td>
                  <td className="text-center px-5 py-3">
                    <span className={cn(
                      "text-xs px-2.5 py-1 rounded-full border font-medium",
                      item.status === "CHYBI" ? "text-red-600 bg-red-50 border-red-200" :
                      item.status === "OBJEDNANO" ? "text-amber-600 bg-amber-50 border-amber-200" :
                      "text-purple-600 bg-purple-50 border-purple-200"
                    )}>
                      {item.status === "CHYBI" ? "Chybí" : item.status === "OBJEDNANO" ? "Objednáno" : "Karanténa"}
                    </span>
                  </td>
                  <td className="px-5 py-3 text-xs">{item.supplierName}</td>
                  <td className="text-center px-5 py-3">
                    <span className={cn(
                      "text-xs px-2 py-1 rounded-lg font-medium",
                      item.poStatus === "AKTIVNÍ" ? "bg-blue-50 text-blue-600" :
                      item.poStatus === "ZPOŽDĚNÍ" ? "bg-red-50 text-red-600" :
                      "bg-slate-100 text-slate-500"
                    )}>
                      {item.poStatus}
                    </span>
                  </td>
                  <td className="px-5 py-3 text-xs">
                    {item.eta ? (
                      <span className={cn(daysUntil(item.eta) < 0 ? "text-red-600 font-semibold" : "text-slate-700")}>
                        {formatDate(item.eta)}
                      </span>
                    ) : "—"}
                  </td>
                  <td className="px-5 py-3">
                    <div className="flex flex-wrap gap-1">
                      {item.ordersAffected.map((o) => (
                        <span key={o} className="text-[10px] px-1.5 py-0.5 bg-slate-100 rounded text-slate-600">
                          {o}
                        </span>
                      ))}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {filtered.length === 0 && (
          <div className="py-12 text-center text-sm text-slate-400">
            <CheckCircle2 className="w-8 h-8 mx-auto mb-2 text-green-400" />
            Žádné položky neodpovídají filtru
          </div>
        )}
      </div>
    </div>
  );
}
