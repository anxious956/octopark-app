"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  ResponsiveContainer,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";

const PERIODS = [
  { label: "Hafta", value: "week" as const },
  { label: "Ay", value: "month" as const },
  { label: "Yil", value: "year" as const },
];

const WEEKLY_DATA = [
  { name: "Pzt", revenue: 8200, occupancy: 65 },
  { name: "Sal", revenue: 9100, occupancy: 72 },
  { name: "Car", revenue: 7800, occupancy: 58 },
  { name: "Per", revenue: 10500, occupancy: 78 },
  { name: "Cum", revenue: 12100, occupancy: 85 },
  { name: "Cmt", revenue: 14800, occupancy: 92 },
  { name: "Paz", revenue: 12480, occupancy: 88 },
];

const MONTHLY_DATA = [
  { name: "Hafta 1", revenue: 35700, occupancy: 65 },
  { name: "Hafta 2", revenue: 42300, occupancy: 72 },
  { name: "Hafta 3", revenue: 38900, occupancy: 68 },
  { name: "Hafta 4", revenue: 45600, occupancy: 80 },
];

const YEARLY_DATA = [
  { name: "Oca", revenue: 95000, occupancy: 60 },
  { name: "Sub", revenue: 102000, occupancy: 65 },
  { name: "Mar", revenue: 118000, occupancy: 72 },
  { name: "Nis", revenue: 125000, occupancy: 78 },
  { name: "May", revenue: 135000, occupancy: 82 },
  { name: "Haz", revenue: 142000, occupancy: 85 },
];

export default function AnalyticsPage() {
  const [period, setPeriod] = useState<"week" | "month" | "year">("week");

  const getData = () => {
    switch (period) {
      case "month":
        return MONTHLY_DATA;
      case "year":
        return YEARLY_DATA;
      default:
        return WEEKLY_DATA;
    }
  };

  const data = getData();

  return (
    <div className="min-h-dvh bg-slate-50 dark:bg-slate-950">
      {/* Header */}
      <div className="sticky top-0 z-10 bg-white/50 dark:bg-slate-900/50 backdrop-blur-lg border-b border-slate-200 dark:border-slate-800">
        <div className="px-5 pt-6 pb-4 safe-top">
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white mb-4">
            Analitik
          </h1>
          <div className="flex gap-2">
            {PERIODS.map((p) => (
              <button
                key={p.value}
                onClick={() => setPeriod(p.value)}
                className={cn(
                  "px-4 py-2 rounded-lg font-medium transition-all",
                  period === p.value
                    ? "bg-blue-600 text-white"
                    : "bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-300 dark:hover:bg-slate-700"
                )}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="px-5 py-5 pb-8">
        {/* Revenue Chart */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-5 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5"
        >
          <h2 className="font-semibold text-slate-900 dark:text-white mb-4">
            Gelir Trendi
          </h2>
          <div className="h-64 -mx-3">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data}>
                <defs>
                  <linearGradient id="analyticsGrad" x1="0" y1="0" x2="0" y2="1">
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
                  tick={{ fontSize: 12, fill: "#94a3b8" }}
                />
                <YAxis hide />
                <Tooltip
                  contentStyle={{
                    background: "#1e293b",
                    border: "1px solid #334155",
                    borderRadius: 8,
                    fontSize: 12,
                    color: "#f1f5f9",
                  }}
                  formatter={(value) => [
                    `${Number(value).toLocaleString("tr-TR")} TL`,
                    "Gelir",
                  ]}
                />
                <Area
                  type="monotone"
                  dataKey="revenue"
                  stroke="#0066FF"
                  strokeWidth={2.5}
                  fill="url(#analyticsGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* Occupancy Chart */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="mb-5 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5"
        >
          <h2 className="font-semibold text-slate-900 dark:text-white mb-4">
            Doluluk Orani
          </h2>
          <div className="h-64 -mx-3">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data}>
                <defs>
                  <linearGradient id="occupancyGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#10B981" stopOpacity={0.8} />
                    <stop offset="100%" stopColor="#10B981" stopOpacity={0.4} />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="#e2e8f0"
                  vertical={false}
                />
                <XAxis
                  dataKey="name"
                  tick={{ fontSize: 12, fill: "#94a3b8" }}
                />
                <YAxis hide />
                <Tooltip
                  contentStyle={{
                    background: "#1e293b",
                    border: "1px solid #334155",
                    borderRadius: 8,
                    fontSize: 12,
                    color: "#f1f5f9",
                  }}
                  formatter={(value) => [`%${value}`, "Doluluk"]}
                />
                <Bar
                  dataKey="occupancy"
                  fill="url(#occupancyGrad)"
                  radius={[8, 8, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* Summary Stats */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="grid grid-cols-2 gap-3"
        >
          <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-4">
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-2">
              Toplam Gelir
            </p>
            <p className="text-xl font-bold text-slate-900 dark:text-white">
              {data
                .reduce((sum, d) => sum + d.revenue, 0)
                .toLocaleString("tr-TR")}{" "}
              TL
            </p>
          </div>
          <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-4">
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-2">
              Ort. Doluluk
            </p>
            <p className="text-xl font-bold text-slate-900 dark:text-white">
              %
              {(
                data.reduce((sum, d) => sum + d.occupancy, 0) / data.length
              ).toFixed(0)}
            </p>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
