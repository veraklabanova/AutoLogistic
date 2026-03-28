"use client";

import { useState } from "react";
import {
  Factory,
  AlertTriangle,
  CheckCircle,
  ScanLine,
  Send,
  Package,
  ClipboardList,
} from "lucide-react";
import {
  orders,
  batches,
  getMaterial,
  getStatusColor,
  getStatusLabel,
  discrepancies,
} from "@/lib/data";
import { cn, formatDate, formatDateTime } from "@/lib/utils";
import type { MaterialStatus } from "@/lib/types";

export default function VyrobaPage() {
  const [selectedOrder, setSelectedOrder] = useState(orders[1]);
  const [showModal, setShowModal] = useState(false);
  const [scanInput, setScanInput] = useState("");
  const [scanResult, setScanResult] = useState<{ success: boolean; message: string } | null>(null);
  const [reportForm, setReportForm] = useState({ batch: "", reason: "" });
  const [reportSent, setReportSent] = useState(false);

  const activeOrders = orders.filter(
    (o) => o.status !== "green"
  ).sort((a, b) => a.priority - b.priority);

  function handleScan() {
    const found = batches.find((b) => b.batchNumber === scanInput.trim());
    if (found) {
      const mat = getMaterial(found.materialId);
      setScanResult({
        success: true,
        message: `Šarže ${found.batchNumber} · ${mat?.name} · ${found.quantity} ${mat?.unit} · Lokace: ${found.location}`,
      });
    } else {
      setScanResult({
        success: false,
        message: `Šarže "${scanInput}" nenalezena v systému`,
      });
    }
  }

  function handleReport() {
    setReportSent(true);
    setTimeout(() => {
      setShowModal(false);
      setReportSent(false);
      setReportForm({ batch: "", reason: "" });
    }, 2000);
  }

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <Factory className="w-6 h-6 text-blue-600" />
          Výroba / Hala
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          Potvrzení šarží a hlášení nesouladů · Max. 3 kliky
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Order selection */}
        <div className="bg-white rounded-xl border border-slate-200">
          <div className="px-5 py-4 border-b border-slate-100">
            <h2 className="text-sm font-semibold text-slate-700 flex items-center gap-2">
              <ClipboardList className="w-4 h-4 text-slate-400" />
              Aktivní zakázky
            </h2>
          </div>
          <div className="divide-y divide-slate-100">
            {activeOrders.map((order) => (
              <button
                key={order.id}
                onClick={() => setSelectedOrder(order)}
                className={cn(
                  "w-full text-left px-5 py-3 hover:bg-slate-50 transition-colors",
                  selectedOrder.id === order.id && "bg-blue-50 border-l-2 border-blue-600"
                )}
              >
                <div className="flex items-center gap-2">
                  <div className={cn("w-2.5 h-2.5 rounded-full",
                    order.status === "red" ? "bg-red-500" : order.status === "yellow" ? "bg-amber-400" : "bg-purple-500"
                  )} />
                  <span className="font-semibold text-sm">{order.orderNumber}</span>
                </div>
                <p className="text-xs text-slate-500 mt-0.5 ml-[18px]">{order.productName}</p>
              </button>
            ))}
          </div>
        </div>

        {/* Center: Materials for selected order */}
        <div className="lg:col-span-2 space-y-6">
          {/* Material list */}
          <div className="bg-white rounded-xl border border-slate-200">
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h2 className="text-sm font-semibold text-slate-700">
                  {selectedOrder.orderNumber} · {selectedOrder.productName}
                </h2>
                <p className="text-xs text-slate-400">{selectedOrder.customerName} · Expedice: {formatDate(selectedOrder.expeditionDate)}</p>
              </div>
              <button
                onClick={() => setShowModal(true)}
                className="bg-red-600 hover:bg-red-700 text-white text-sm font-medium px-4 py-2 rounded-lg flex items-center gap-2 transition-colors"
              >
                <AlertTriangle className="w-4 h-4" />
                Nahlásit nesoulad
              </button>
            </div>

            <div className="divide-y divide-slate-100">
              {selectedOrder.materials.map((mat, i) => {
                const m = getMaterial(mat.materialId);
                const allocatedBatches = mat.allocatedBatches
                  .map((id) => batches.find((b) => b.id === id))
                  .filter(Boolean);
                return (
                  <div key={i} className="px-5 py-4">
                    <div className="flex items-center justify-between mb-2">
                      <div>
                        <p className="font-semibold text-sm">{m?.code} — {m?.name}</p>
                        <p className="text-xs text-slate-400">Potřeba: {mat.requiredQuantity} {m?.unit}</p>
                      </div>
                      <span className={cn("text-xs px-2.5 py-1 rounded-full border font-medium", getStatusColor(mat.status))}>
                        {getStatusLabel(mat.status)}
                      </span>
                    </div>
                    {allocatedBatches.length > 0 && (
                      <div className="mt-2 space-y-1">
                        {allocatedBatches.map((b) => b && (
                          <div key={b.id} className="text-xs bg-slate-50 px-3 py-2 rounded-lg flex items-center justify-between">
                            <span>
                              <Package className="w-3 h-3 inline mr-1 text-slate-400" />
                              Šarže: <strong>{b.batchNumber}</strong> · {b.quantity} {m?.unit} · {b.location}
                            </span>
                            <CheckCircle className="w-4 h-4 text-green-500" />
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Batch scanner */}
          <div className="bg-white rounded-xl border border-slate-200 p-5">
            <h2 className="text-sm font-semibold text-slate-700 mb-3 flex items-center gap-2">
              <ScanLine className="w-4 h-4 text-slate-400" />
              Ověření šarže (simulace skeneru)
            </h2>
            <div className="flex gap-3">
              <input
                type="text"
                value={scanInput}
                onChange={(e) => { setScanInput(e.target.value); setScanResult(null); }}
                placeholder="Zadejte nebo naskenujte číslo šarže..."
                className="flex-1 px-4 py-2.5 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                onKeyDown={(e) => e.key === "Enter" && handleScan()}
              />
              <button
                onClick={handleScan}
                className="bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium px-5 py-2.5 rounded-lg transition-colors"
              >
                Ověřit
              </button>
            </div>
            {scanResult && (
              <div className={cn(
                "mt-3 px-4 py-3 rounded-lg text-sm flex items-center gap-2",
                scanResult.success ? "bg-green-50 text-green-700" : "bg-red-50 text-red-700"
              )}>
                {scanResult.success ? <CheckCircle className="w-4 h-4" /> : <AlertTriangle className="w-4 h-4" />}
                {scanResult.message}
              </div>
            )}
            <p className="text-[11px] text-slate-400 mt-2">
              Zkuste: SRJ-2024-0451, ALU-2024-0198, NRZ-2024-0087
            </p>
          </div>
        </div>
      </div>

      {/* Discrepancy Report Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl">
            <div className="px-6 py-5 border-b border-slate-100">
              <h2 className="text-lg font-bold flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-red-600" />
                Nahlásit nesoulad
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                Zakázka {selectedOrder.orderNumber}
              </p>
            </div>
            {reportSent ? (
              <div className="p-10 text-center">
                <CheckCircle className="w-12 h-12 text-green-500 mx-auto mb-3" />
                <p className="font-semibold text-lg">Nesoulad nahlášen</p>
                <p className="text-sm text-slate-500 mt-1">Šarže přesunuta do virtuální karantény</p>
              </div>
            ) : (
              <div className="p-6 space-y-4">
                <div>
                  <label className="text-sm font-medium text-slate-700 block mb-1.5">Šarže</label>
                  <select
                    value={reportForm.batch}
                    onChange={(e) => setReportForm({ ...reportForm, batch: e.target.value })}
                    className="w-full px-3 py-2.5 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                  >
                    <option value="">Vyberte šarži...</option>
                    {selectedOrder.materials.flatMap((m) =>
                      m.allocatedBatches.map((bId) => {
                        const b = batches.find((bb) => bb.id === bId);
                        return b ? (
                          <option key={b.id} value={b.id}>
                            {b.batchNumber} — {getMaterial(b.materialId)?.code}
                          </option>
                        ) : null;
                      })
                    )}
                  </select>
                </div>
                <div>
                  <label className="text-sm font-medium text-slate-700 block mb-1.5">Důvod nesouladu</label>
                  <textarea
                    value={reportForm.reason}
                    onChange={(e) => setReportForm({ ...reportForm, reason: e.target.value })}
                    placeholder="Popis problému..."
                    rows={3}
                    className="w-full px-3 py-2.5 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                  />
                </div>
                <div className="flex gap-3 pt-2">
                  <button
                    onClick={() => { setShowModal(false); setReportForm({ batch: "", reason: "" }); }}
                    className="flex-1 px-4 py-2.5 text-sm font-medium border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors"
                  >
                    Zrušit
                  </button>
                  <button
                    onClick={handleReport}
                    disabled={!reportForm.batch || !reportForm.reason}
                    className="flex-1 bg-red-600 hover:bg-red-700 disabled:bg-slate-300 disabled:cursor-not-allowed text-white text-sm font-medium px-4 py-2.5 rounded-lg flex items-center justify-center gap-2 transition-colors"
                  >
                    <Send className="w-4 h-4" />
                    Odeslat hlášení
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
