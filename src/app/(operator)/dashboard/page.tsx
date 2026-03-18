"use client";

import { motion } from "framer-motion";
import {
  TrendingUp,
  TrendingDown,
  ParkingSquare,
  DollarSign,
  Users,
  ChevronRight,
  CalendarClock,
} from "lucide-react";
import Link from "next/link";
import { Avatar } from "@/components/ui";
import { cn, formatCurrency } from "@/lib/utils";
import {
  AreaChart,
  Area,
  ResponsiveContainer,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";

const KPI_DATA = [
  {
    label: "Bugunku Gelir",
    value: 12_480,
    change: 18.2,
    positive: true,
    icon: DollarSign,
    format: "currency" as const,
  },
  {
    label: "Doluluk Orani",
    value: 78,
    change: 5.1,
    positive: true,
    icon: ParkingSquare,
    format: "percent" as const,
  },
  {
    label: "Aktif Rezervasyon",
    value: 34,
    change: -3.2,
    positive: false,
    icon: CalendarClock,
    format: "number" as const,
  },
  {
    label: "Toplam Surucu",
    value: 1_247,
    change: 12.5,
    positive: true,
    icon: Users,
    format: "number" as const,
  },
];

const REVENUE_CHART = [
  { name: "Pzt", revenue: 8200 },
  { name: "Sal", revenue: 9100 },
  { name: "Car", revenue: 7800 },
  { name: "Per", revenue: 10500 },
  { name: "Cum", revenue: 12100 },
  { name: "Cmt", revenue: 14800 },
  { name: "Paz", revenue: 12480 },
];

const RECENT_RESERVATIONS = [
  {
    id: "r1",
    driver: "Ahmet Yilmaz",
    lot: "Taksim Otopark",
    time: "14:30",
    plate: "34 ABC 123",
    status: "active" as const,
  },
  {
    id: "r2",
    driver: "Elif Demir",
    lot: "Nisantasi Park",
    time: "13:45",
    plate: "34 XY 789",
    status: "confirmed" as const,
  },
  {
    id: "r3",
    driver: "Mehmet Kaya",
    lot: "Taksim Otopark",
    time: "12:00",
    plate: "06 AB 456",
    status: "completed" as const,
  },
  {
    id: "r4",
    driver: "Zeynep Arslan",
    lot: "Nisantasi Park",
    time: "11:30",
    plate: "34 CD 321",
    status: "completed" as const,
  },
];

const STATUS_MAP = {
  active: {
    label: "Aktif",
    color: "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300",
  },
  confirmed: {
    label: "Onaylandi",
    color: "bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300",
  },
  completed: {
    label: "Tamamlandi",
    color: "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300",
  },
};

function formatKPI(value: number, format: string): string {
  switch (format) {
    case "currency":
      return formatCurrency(value);
    case "percent":
      return `%${value}`;
    default:
      return value.toLocaleString("tr-TR");
  }
}

export default function DashboardPage() {
  return (
    <div className="min-h-dvh bg-slate-50 dark:bg-slate-950">
      {/* Header */}
      <div className="sticky top-0 z-10 bg-white/50 dark:bg-slate-900/50 backdrop-blur-lg border-b border-slate-200 dark:border-slate-800">
        <div className="px-5 pt-6 pb-4 safe-top">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">
                Hosgeldiniz
              </p>
              <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
                Isletmeci Paneli
              </h1>
            </div>
            <Avatar name="Operator" size="md" />
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="px-5 py-5">
        {/* KPI Cards Grid */}
        <div className="grid grid-cols-2 gap-3 mb-5">
          {KPI_DATA.map((kpi, i) => {
            const Icon = kpi.icon;
            return (
              <motion.div
                key={kpi.label}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
              >
                <div className={cn(
                  "p-4 rounded-xl border transition-all",
                  "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800",
                  "hover:border-slate-300 dark:hover:border-slate-700 hover:shadow-sm",
                  "active:scale-95"
                )}>
                  <div className="flex items-start justify-between mb-3">
                    <div className="w-10 h-10 rounded-lg bg-blue-100 dark:bg-blue-950 flex items-center justify-center">
                      <Icon className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                    </div>
                    <div
                      className={cn(
                        "flex items-center gap-1 text-xs font-semibold",
                        kpi.positive
                          ? "text-emerald-600 dark:text-emerald-400"
                          : "text-red-600 dark:text-red-400"
                      )}
                    >
                      {kpi.positive ? (
                        <TrendingUp className="w-3.5 h-3.5" />
                      ) : (
                        <TrendingDown className="w-3.5 h-3.5" />
                      )}
                      {Math.abs(kpi.change).toFixed(1)}%
                    </div>
                  </div>
                  <p className="text-lg font-bold font-mono text-slate-900 dark:text-white mb-1">
                    {formatKPI(kpi.value, kpi.format)}
                  </p>
                  <p className="text-xs font-medium text-slate-600 dark:text-slate-400">
                    {kpi.label}
                  </p>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Revenue Chart */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="mb-5"
        >
          <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="font-semibold text-slate-900 dark:text-white">
                  Haftalik Gelir
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Son 7 gun
                </p>
              </div>
              <Link
                href="/analytics"
                className="text-xs font-semibold text-blue-600 dark:text-blue-400 flex items-center gap-1 hover:text-blue-700 dark:hover:text-blue-300 transition-colors"
              >
                Detay
                <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            </div>
            <div className="h-48 -mx-3">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={REVENUE_CHART}>
                  <defs>
                    <linearGradient id="dashboardGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#0066FF" stopOpacity={0.2} />
                      <stop offset="100%" stopColor="#0066FF" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="#e2e8f0"
                    vertical={false}
                  />
                  <XAxis
                    dataKey="name"
                    axisLine={false}
                    tickLine={false}
                    tick={{
                      fontSize: 12,
                      fill: "#94a3b8",
                      fontWeight: 500,
                    }}
                  />
                  <YAxis hide />
                  <Tooltip
                    contentStyle={{
                      background: "#1e293b",
                      border: "1px solid #334155",
                      borderRadius: 8,
                      fontSize: 12,
                      color: "#f1f5f9",
                      boxShadow: "0 10px 30px rgba(0,0,0,0.3)",
                    }}
                    formatter={(value) => [
                      formatCurrency(Number(value)),
                      "Gelir",
                    ]}
                    labelFormatter={(label) => `Pazartes Gunu: ${label}`}
                  />
                  <Area
                    type="monotone"
                    dataKey="revenue"
                    stroke="#0066FF"
                    strokeWidth={2.5}
                    fill="url(#dashboardGrad)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </motion.div>

        {/* Recent Reservations */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25 }}
          className="pb-8"
        >
          <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-slate-900 dark:text-white">
                Son Rezervasyonlar
              </h3>
              <Link
                href="/reservations"
                className="text-xs font-semibold text-blue-600 dark:text-blue-400 flex items-center gap-1 hover:text-blue-700 dark:hover:text-blue-300 transition-colors"
              >
                Tumu
                <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            </div>
            <div className="space-y-2">
              {RECENT_RESERVATIONS.map((res) => {
                const statusInfo = STATUS_MAP[res.status];
                return (
                  <div
                    key={res.id}
                    className="flex items-center gap-3 p-3 rounded-lg border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                  >
                    <Avatar name={res.driver} size="sm" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-slate-900 dark:text-white truncate">
                        {res.driver}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {res.lot}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs font-mono text-slate-500 dark:text-slate-400">
                        {res.time}
                      </p>
                      <span
                        className={cn(
                          "inline-block text-xs font-semibold px-2.5 py-1 rounded-full mt-1",
                          statusInfo.color
                        )}
                      >
                        {statusInfo.label}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
