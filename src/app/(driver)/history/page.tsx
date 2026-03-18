"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  CalendarClock,
  MapPin,
  Clock,
  CircleCheck,
  CircleX,
  Timer,
  AlertCircle,
  DollarSign,
  TrendingUp,
} from "lucide-react";
import { EmptyState } from "@/components/ui";
import { cn, formatCurrency, formatDate, formatDuration } from "@/lib/utils";
import type { ReservationStatus } from "@/types";

type TabFilter = "all" | "active" | "completed" | "cancelled";

const TABS: { value: TabFilter; label: string }[] = [
  { value: "all", label: "Tumu" },
  { value: "active", label: "Aktif" },
  { value: "completed", label: "Tamamlanan" },
  { value: "cancelled", label: "Iptal" },
];

const STATUS_CONFIG: Record<
  ReservationStatus,
  { label: string; color: string; bgColor: string; icon: typeof CircleCheck }
> = {
  pending: { label: "Bekliyor", color: "text-amber-600 dark:text-amber-400", bgColor: "bg-amber-50 dark:bg-amber-900/30", icon: Timer },
  confirmed: { label: "Onaylandi", color: "text-primary", bgColor: "bg-primary/10", icon: CircleCheck },
  active: { label: "Aktif", color: "text-emerald-600 dark:text-emerald-400", bgColor: "bg-emerald-50 dark:bg-emerald-900/30", icon: Timer },
  completed: { label: "Tamamlandi", color: "text-text-secondary", bgColor: "bg-slate-100 dark:bg-slate-800", icon: CircleCheck },
  cancelled: { label: "Iptal", color: "text-red-600 dark:text-red-400", bgColor: "bg-red-50 dark:bg-red-900/30", icon: CircleX },
  expired: { label: "Suresi Doldu", color: "text-text-tertiary", bgColor: "bg-slate-100 dark:bg-slate-800", icon: AlertCircle },
};

const MOCK_RESERVATIONS = [
  {
    id: "res1",
    lot_name: "Taksim Otopark",
    lot_address: "Siraselviler Cd. No:12, Beyoglu",
    status: "active" as ReservationStatus,
    scheduled_start: new Date(Date.now() - 1000 * 60 * 45).toISOString(),
    scheduled_end: new Date(Date.now() + 1000 * 60 * 75).toISOString(),
    final_cost: null,
    estimated_cost: 120,
    vehicle_plate: "34 ABC 123",
  },
  {
    id: "res2",
    lot_name: "Nisantasi Park",
    lot_address: "Tesvikiye Cd. No:45, Sisli",
    status: "completed" as ReservationStatus,
    scheduled_start: new Date(Date.now() - 1000 * 60 * 60 * 26).toISOString(),
    scheduled_end: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(),
    final_cost: 160,
    estimated_cost: 160,
    vehicle_plate: "34 ABC 123",
  },
  {
    id: "res3",
    lot_name: "Kadikoy Rihtim Otopark",
    lot_address: "Rihtim Cd. No:78, Kadikoy",
    status: "completed" as ReservationStatus,
    scheduled_start: new Date(Date.now() - 1000 * 60 * 60 * 72).toISOString(),
    scheduled_end: new Date(Date.now() - 1000 * 60 * 60 * 69).toISOString(),
    final_cost: 105,
    estimated_cost: 105,
    vehicle_plate: "34 XY 456",
  },
  {
    id: "res4",
    lot_name: "Levent Metro Park",
    lot_address: "Buyukdere Cd. No:185, Sisli",
    status: "cancelled" as ReservationStatus,
    scheduled_start: new Date(Date.now() - 1000 * 60 * 60 * 96).toISOString(),
    scheduled_end: new Date(Date.now() - 1000 * 60 * 60 * 94).toISOString(),
    final_cost: null,
    estimated_cost: 90,
    vehicle_plate: "34 ABC 123",
  },
  {
    id: "res5",
    lot_name: "Mecidiyekoy Tower Park",
    lot_address: "Buyukdere Cd. No:100, Mecidiyekoy",
    status: "completed" as ReservationStatus,
    scheduled_start: new Date(Date.now() - 1000 * 60 * 60 * 168).toISOString(),
    scheduled_end: new Date(Date.now() - 1000 * 60 * 60 * 165).toISOString(),
    final_cost: 270,
    estimated_cost: 270,
    vehicle_plate: "34 ABC 123",
  },
];

export default function HistoryPage() {
  const [activeTab, setActiveTab] = useState<TabFilter>("all");

  const filtered = MOCK_RESERVATIONS.filter((r) => {
    if (activeTab === "all") return true;
    if (activeTab === "active") return r.status === "active" || r.status === "confirmed";
    if (activeTab === "completed") return r.status === "completed";
    if (activeTab === "cancelled") return r.status === "cancelled" || r.status === "expired";
    return true;
  });

  const totalSpent = MOCK_RESERVATIONS.filter((r) => r.status === "completed").reduce((sum, r) => sum + (r.final_cost ?? 0), 0);
  const totalTrips = MOCK_RESERVATIONS.filter((r) => r.status === "completed").length;

  return (
    <div className="min-h-dvh bg-bg-light dark:bg-bg-dark">
      {/* Sticky Header */}
      <div className="sticky top-0 z-10 bg-white/80 dark:bg-slate-900/80 backdrop-blur-2xl safe-top">
        <div className="px-5 pt-4 pb-3">
          <h1 className="text-[20px] font-bold text-text-primary dark:text-text-dark-primary tracking-tight">Park Gecmisi</h1>

          {/* Quick stats */}
          <div className="flex gap-2.5 mt-3">
            <div className="flex-1 px-3.5 py-2.5 rounded-2xl bg-primary/5 dark:bg-primary/10">
              <div className="flex items-center gap-1.5 mb-1">
                <DollarSign className="w-3.5 h-3.5 text-primary" />
                <span className="text-[11px] text-text-tertiary font-medium">Toplam</span>
              </div>
              <p className="text-[16px] font-bold font-mono text-text-primary dark:text-text-dark-primary tabular-nums">{formatCurrency(totalSpent)}</p>
            </div>
            <div className="flex-1 px-3.5 py-2.5 rounded-2xl bg-emerald-50 dark:bg-emerald-900/20">
              <div className="flex items-center gap-1.5 mb-1">
                <TrendingUp className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                <span className="text-[11px] text-text-tertiary font-medium">Park</span>
              </div>
              <p className="text-[16px] font-bold font-mono text-text-primary dark:text-text-dark-primary tabular-nums">{totalTrips}</p>
            </div>
          </div>

          {/* Tabs */}
          <div className="flex gap-1.5 mt-3 overflow-x-auto scrollbar-none">
            {TABS.map((tab) => (
              <button
                key={tab.value}
                onClick={() => setActiveTab(tab.value)}
                className={cn(
                  "px-3.5 py-[7px] rounded-full text-[12px] font-medium whitespace-nowrap transition-all active:scale-95",
                  activeTab === tab.value
                    ? "bg-text-primary dark:bg-text-dark-primary text-white dark:text-bg-dark"
                    : "bg-slate-100 dark:bg-slate-800 text-text-secondary dark:text-text-dark-secondary"
                )}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
        <div className="h-px bg-black/5 dark:bg-white/5" />
      </div>

      {/* List */}
      <div className="px-5 py-3 space-y-2">
        {filtered.length === 0 ? (
          <EmptyState
            icon={<CalendarClock className="w-6 h-6" />}
            title="Gecmis Bulunamadi"
            description="Bu kategoride henuz park isleminiz bulunmuyor."
          />
        ) : (
          <AnimatePresence mode="popLayout">
            {filtered.map((res, i) => {
              const config = STATUS_CONFIG[res.status];
              const StatusIcon = config.icon;
              const start = new Date(res.scheduled_start);
              const end = new Date(res.scheduled_end);
              const durationMin = Math.round((end.getTime() - start.getTime()) / (1000 * 60));
              const isActive = res.status === "active" || res.status === "confirmed";

              return (
                <motion.div
                  key={res.id}
                  layout
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ delay: i * 0.03 }}
                >
                  <div className={cn(
                    "px-4 py-3.5 rounded-2xl transition-all active:scale-[0.98]",
                    isActive
                      ? "bg-white dark:bg-slate-800 border border-primary/15 dark:border-primary/25 shadow-sm"
                      : "bg-white dark:bg-slate-800/40 border border-transparent"
                  )}>
                    <div className="flex items-start gap-3">
                      {/* Status icon */}
                      <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0", config.bgColor)}>
                        <StatusIcon className={cn("w-[18px] h-[18px]", config.color)} />
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2 mb-0.5">
                          <h3 className="text-[14px] font-semibold text-text-primary dark:text-text-dark-primary truncate">{res.lot_name}</h3>
                          <span className={cn("text-[10px] font-semibold px-2 py-0.5 rounded-full flex-shrink-0", config.bgColor, config.color)}>
                            {config.label}
                          </span>
                        </div>

                        <div className="flex items-center gap-2.5 text-[11px] text-text-tertiary mt-1">
                          <span className="flex items-center gap-0.5">
                            <CalendarClock className="w-3 h-3" />
                            {formatDate(start, "datetime")}
                          </span>
                          <span className="flex items-center gap-0.5">
                            <Clock className="w-3 h-3" />
                            {formatDuration(durationMin)}
                          </span>
                        </div>

                        {/* Bottom row */}
                        <div className="flex items-center justify-between mt-2.5 pt-2 border-t border-slate-100 dark:border-slate-700/50">
                          <span className="text-[11px] font-mono text-text-tertiary">{res.vehicle_plate}</span>
                          <div className="flex items-center gap-1">
                            <span className="text-[15px] font-bold font-mono text-text-primary dark:text-text-dark-primary tabular-nums">
                              {formatCurrency(res.final_cost ?? res.estimated_cost ?? 0)}
                            </span>
                            {!res.final_cost && isActive && (
                              <span className="text-[9px] text-text-tertiary">(tahmini)</span>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        )}
      </div>
    </div>
  );
}
