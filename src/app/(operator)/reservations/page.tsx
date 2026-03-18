"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Search, MapPin, Clock, User } from "lucide-react";
import { Avatar, Badge } from "@/components/ui";
import { cn } from "@/lib/utils";

const TABS = [
  { value: "all" as const, label: "Tumu" },
  { value: "pending" as const, label: "Bekleyen" },
  { value: "active" as const, label: "Aktif" },
  { value: "completed" as const, label: "Tamamlandi" },
];

const MOCK_RESERVATIONS = [
  {
    id: "res-1",
    driver: "Ahmet Yilmaz",
    lot: "Taksim Otopark",
    startTime: "14:30",
    endTime: "16:30",
    date: "Bugün",
    plate: "34 ABC 123",
    status: "active" as const,
    cost: 150,
  },
  {
    id: "res-2",
    driver: "Elif Demir",
    lot: "Nisantasi Park",
    startTime: "13:45",
    endTime: "18:45",
    date: "Bugün",
    plate: "34 XY 789",
    status: "confirmed" as const,
    cost: 300,
  },
  {
    id: "res-3",
    driver: "Mehmet Kaya",
    lot: "Taksim Otopark",
    startTime: "12:00",
    endTime: "14:00",
    date: "Bugün",
    plate: "06 AB 456",
    status: "completed" as const,
    cost: 120,
  },
  {
    id: "res-4",
    driver: "Zeynep Arslan",
    lot: "Nisantasi Park",
    startTime: "11:30",
    endTime: "13:30",
    date: "Dün",
    plate: "34 CD 321",
    status: "completed" as const,
    cost: 120,
  },
  {
    id: "res-5",
    driver: "Can Ozturk",
    lot: "Galataport",
    startTime: "09:00",
    endTime: "17:00",
    date: "Dün",
    plate: "35 EF 567",
    status: "completed" as const,
    cost: 600,
  },
  {
    id: "res-6",
    driver: "Ayse Kaya",
    lot: "Kadikoy Otopark",
    startTime: "10:15",
    endTime: "12:15",
    date: "Dün",
    plate: "34 GH 890",
    status: "completed" as const,
    cost: 120,
  },
];

const STATUS_MAP = {
  pending: {
    label: "Bekleyen",
    color: "bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300",
  },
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
  cancelled: {
    label: "Iptal Edildi",
    color: "bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300",
  },
};

export default function ReservationsPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState<"all" | "pending" | "active" | "completed">(
    "all"
  );

  const filtered = MOCK_RESERVATIONS.filter((res) => {
    const matchesSearch =
      !searchQuery ||
      res.driver.toLowerCase().includes(searchQuery.toLowerCase()) ||
      res.lot.toLowerCase().includes(searchQuery.toLowerCase()) ||
      res.plate.includes(searchQuery);

    if (activeTab === "all") return matchesSearch;
    return matchesSearch && res.status === activeTab;
  });

  return (
    <div className="min-h-dvh bg-slate-50 dark:bg-slate-950">
      {/* Header */}
      <div className="sticky top-0 z-10 bg-white/50 dark:bg-slate-900/50 backdrop-blur-lg border-b border-slate-200 dark:border-slate-800">
        <div className="px-5 pt-6 pb-4 safe-top">
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white mb-4">
            Rezervasyonlar
          </h1>
          <div className="relative mb-4">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Surucu, alan veya plaka ara..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className={cn(
                "w-full pl-10 pr-4 py-2 rounded-lg border",
                "bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700",
                "text-slate-900 dark:text-white placeholder-slate-500 dark:placeholder-slate-400",
                "focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              )}
            />
          </div>
          <div className="flex gap-2 overflow-x-auto pb-2">
            {TABS.map((tab) => (
              <button
                key={tab.value}
                onClick={() => setActiveTab(tab.value)}
                className={cn(
                  "px-4 py-2 rounded-lg font-medium whitespace-nowrap transition-all text-sm",
                  activeTab === tab.value
                    ? "bg-blue-600 text-white"
                    : "bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-300 dark:hover:bg-slate-700"
                )}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="px-5 py-5 pb-8">
        {filtered.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-slate-500 dark:text-slate-400">
              Rezervasyon bulunamadi
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {filtered.map((res, i) => {
              const statusInfo = STATUS_MAP[res.status];
              return (
                <motion.div
                  key={res.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                >
                  <div className={cn(
                    "p-4 rounded-xl border transition-all",
                    "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800",
                    "hover:border-slate-300 dark:hover:border-slate-700 hover:shadow-sm"
                  )}>
                    {/* Header */}
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-start gap-3 flex-1 min-w-0">
                        <Avatar name={res.driver} size="sm" />
                        <div className="flex-1 min-w-0">
                          <p className="font-semibold text-slate-900 dark:text-white truncate">
                            {res.driver}
                          </p>
                          <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                            {res.plate}
                          </p>
                        </div>
                      </div>
                      <Badge className={cn("text-xs", statusInfo.color)}>
                        {statusInfo.label}
                      </Badge>
                    </div>

                    {/* Details */}
                    <div className="space-y-2 mb-3">
                      <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400">
                        <MapPin className="w-4 h-4 flex-shrink-0" />
                        <span className="truncate">{res.lot}</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400">
                        <Clock className="w-4 h-4 flex-shrink-0" />
                        <span>{res.date}</span>
                        <span className="font-mono">
                          {res.startTime} - {res.endTime}
                        </span>
                      </div>
                    </div>

                    {/* Footer */}
                    <div className="flex items-center justify-between pt-3 border-t border-slate-200 dark:border-slate-800">
                      <p className="text-sm font-semibold text-slate-900 dark:text-white">
                        {res.cost} TL
                      </p>
                      <button className="text-xs font-medium text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300">
                        Detaylar
                      </button>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
