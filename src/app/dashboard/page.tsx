"use client";

import { useState } from "react";
import {
  Package,
  AlertTriangle,
  CheckCircle2,
  Clock,
  TrendingUp,
  ChevronDown,
  ChevronUp,
  ArrowRightLeft,
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import {
  orders,
  materials,
  getOrderStatusColor,
  getStatusLabel,
  getStatusColor,
  getMaterial,
} from "@/lib/data";
import { cn, daysUntil, formatDate } from "@/lib/utils";
import type { Order, OrderMaterial } from "@/lib/types";

function KpiCard({
  title,
  value,
  subtitle,
  icon: Icon,
  color,
}: {
  title: string;
  value: string | number;
  subtitle: string;
  icon: React.ElementType;
  color: string;
}) {
  return (
    <div className="bg-white rounded-xl border border-slate-200 p-5">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-slate-500">{title}</p>
          <p className="text-2xl font-bold mt-1">{value}</p>
          <p className="text-xs text-slate-400 mt-1">{subtitle}</p>
        </div>
        <div className={cn("w-12 h-12 rounded-xl flex items-center justify-center", color)}>
          <Icon className="w-6 h-6 text-white" />
        </div>
      </div>
    </div>
  );
}

function OrderRow({ order, expanded, onToggle }: { order: Order; expanded: boolean; onToggle: () => void }) {
  const days = daysUntil(order.expeditionDate);
  return (
    <div className="border-b border-slate-100 last:border-0">
      <div
        className="flex items-center gap-4 px-5 py-3.5 hover:bg-slate-50 cursor-pointer transition-colors"
        onClick={onToggle}
      >
        <div className={cn("w-3 h-3 rounded-full shrink-0", getOrderStatusColor(order.status))} />
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-sm">{order.orderNumber}</span>
            <span className="text-xs px-2 py-0.5 bg-slate-100 rounded-full text-slate-500">
              P{order.priority}
            </span>
          </div>
          <p className="text-xs text-slate-500 truncate">{order.customerName} · {order.productName}</p>
        </div>
        <div className="text-right shrink-0">
          <p className="text-sm font-medium">{formatDate(order.expeditionDate)}</p>
          <p className={cn("text-xs", days <= 3 ? "text-red-600 font-semibold" : "text-slate-400")}>
            {days <= 0 ? "Po termínu!" : `za ${days} dní`}
          </p>
        </div>
        <div className="text-slate-400">
          {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </div>
      </div>
      {expanded && (
        <div className="px-5 pb-4 bg-slate-50/60">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-xs text-slate-400 uppercase tracking-wider">
                <th className="text-left py-2 font-medium">Materiál</th>
                <th className="text-right py-2 font-medium">Potřeba</th>
                <th className="text-center py-2 font-medium">Stav</th>
                <th className="text-right py-2 font-medium">Akce</th>
              </tr>
            </thead>
            <tbody>
              {order.materials.map((mat: OrderMaterial, i: number) => {
                const m = getMaterial(mat.materialId);
                return (
                  <tr key={i} className="border-t border-slate-200/60">
                    <td className="py-2.5">
                      <p className="font-medium">{m?.code}</p>
                      <p className="text-xs text-slate-400">{m?.name}</p>
                    </td>
                    <td className="text-right">{mat.requiredQuantity} {m?.unit}</td>
                    <td className="text-center">
                      <span className={cn("text-xs px-2.5 py-1 rounded-full border font-medium", getStatusColor(mat.status))}>
                        {getStatusLabel(mat.status)}
                      </span>
                    </td>
                    <td className="text-right">
                      <button className="text-xs text-blue-600 hover:text-blue-800 font-medium inline-flex items-center gap-1">
                        <ArrowRightLeft className="w-3 h-3" />
                        Override
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default function DashboardPage() {
  const [expandedId, setExpandedId] = useState<string | null>("ZAK-002");

  const totalOrders = orders.length;
  const atRisk = orders.filter((o) => o.status === "red" || o.status === "purple").length;
  const covered = orders.filter((o) => o.status === "green").length;
  const expiring = orders.filter((o) => daysUntil(o.expeditionDate) <= 5).length;

  const statusCounts = [
    { name: "Pokryto", value: orders.filter((o) => o.status === "green").length, color: "#22c55e" },
    { name: "Objednáno", value: orders.filter((o) => o.status === "yellow").length, color: "#f59e0b" },
    { name: "Chybí", value: orders.filter((o) => o.status === "red").length, color: "#ef4444" },
    { name: "Karanténa", value: orders.filter((o) => o.status === "purple").length, color: "#8b5cf6" },
  ];

  const timelineData = orders
    .sort((a, b) => new Date(a.expeditionDate).getTime() - new Date(b.expeditionDate).getTime())
    .slice(0, 8)
    .map((o) => ({
      name: o.orderNumber.split("-").slice(1).join("-"),
      dny: daysUntil(o.expeditionDate),
      fill: o.status === "red" ? "#ef4444" : o.status === "yellow" ? "#f59e0b" : o.status === "purple" ? "#8b5cf6" : "#22c55e",
    }));

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold">PM Dashboard</h1>
        <p className="text-sm text-slate-500 mt-1">
          Přehled zakázek a materiálového pokrytí · Poslední sync: dnes 07:42
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <KpiCard title="Celkem zakázek" value={totalOrders} subtitle="aktivních v systému" icon={Package} color="bg-blue-600" />
        <KpiCard title="Ohrožené" value={atRisk} subtitle="červené + fialové" icon={AlertTriangle} color="bg-red-500" />
        <KpiCard title="Plně pokryté" value={covered} subtitle={`${Math.round((covered / totalOrders) * 100)}% celkově`} icon={CheckCircle2} color="bg-green-600" />
        <KpiCard title="Blízká expedice" value={expiring} subtitle="do 5 dnů" icon={Clock} color="bg-amber-500" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 p-5">
          <h2 className="text-sm font-semibold text-slate-700 mb-4 flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-slate-400" />
            Dny do expedice
          </h2>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={timelineData} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="name" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip
                contentStyle={{ fontSize: 12, borderRadius: 8, border: "1px solid #e2e8f0" }}
                formatter={(value) => [`${value} dní`, "Do expedice"]}
              />
              <Bar dataKey="dny" radius={[4, 4, 0, 0]} barSize={32}>
                {timelineData.map((entry, i) => (
                  <Cell key={i} fill={entry.fill} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-5">
          <h2 className="text-sm font-semibold text-slate-700 mb-4">Stav pokrytí</h2>
          <ResponsiveContainer width="100%" height={180}>
            <PieChart>
              <Pie
                data={statusCounts}
                cx="50%"
                cy="50%"
                innerRadius={50}
                outerRadius={75}
                paddingAngle={3}
                dataKey="value"
              >
                {statusCounts.map((entry, i) => (
                  <Cell key={i} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{ fontSize: 12, borderRadius: 8, border: "1px solid #e2e8f0" }}
              />
            </PieChart>
          </ResponsiveContainer>
          <div className="flex flex-wrap gap-x-4 gap-y-1 justify-center mt-2">
            {statusCounts.map((s) => (
              <div key={s.name} className="flex items-center gap-1.5 text-xs text-slate-600">
                <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: s.color }} />
                {s.name} ({s.value})
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200">
        <div className="px-5 py-4 border-b border-slate-100">
          <h2 className="text-sm font-semibold text-slate-700">
            Zakázky podle priority
          </h2>
        </div>
        {orders
          .sort((a, b) => a.priority - b.priority)
          .map((order) => (
            <OrderRow
              key={order.id}
              order={order}
              expanded={expandedId === order.id}
              onToggle={() => setExpandedId(expandedId === order.id ? null : order.id)}
            />
          ))}
      </div>
    </div>
  );
}
