"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Plus, MapPin, Star, ChevronRight, Search } from "lucide-react";
import Link from "next/link";
import { Button, Badge } from "@/components/ui";
import { MOCK_PARKING_LOTS } from "@/lib/mock-data";
import { PARKING_LOT_TYPES } from "@/constants";
import { cn, formatCurrency } from "@/lib/utils";

export default function LotsPage() {
  const [searchQuery, setSearchQuery] = useState("");

  const myLots = MOCK_PARKING_LOTS.slice(0, 4);

  const filtered = myLots.filter(
    (lot) =>
      !searchQuery ||
      lot.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      lot.address.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getAvailabilityColor = (available: number, total: number) => {
    const percentage = (available / total) * 100;
    if (percentage > 30) return "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300";
    if (percentage > 10) return "bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300";
    return "bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300";
  };

  return (
    <div className="min-h-dvh bg-slate-50 dark:bg-slate-950">
      {/* Header */}
      <div className="sticky top-0 z-10 bg-white/50 dark:bg-slate-900/50 backdrop-blur-lg border-b border-slate-200 dark:border-slate-800">
        <div className="px-5 pt-6 pb-4 safe-top">
          <div className="flex items-center justify-between mb-4">
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
              Park Alanlari
            </h1>
            <Link href="/lots/new">
              <Button className="gap-2" size="sm">
                <Plus className="w-4 h-4" />
                Yeni Ekle
              </Button>
            </Link>
          </div>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Alan adı veya adres ara..."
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
        </div>
      </div>

      {/* Content */}
      <div className="px-5 py-5">
        {filtered.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-slate-500 dark:text-slate-400 mb-4">
              {searchQuery
                ? "Arama sonucu bulunamadi"
                : "Henuz bir park alani eklemediniz"}
            </p>
            {!searchQuery && (
              <Link href="/lots/new">
                <Button>Ilk Alani Ekle</Button>
              </Link>
            )}
          </div>
        ) : (
          <div className="space-y-3 pb-8">
            {filtered.map((lot, i) => (
              <motion.div
                key={lot.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
              >
                <Link href={`/lots/${lot.id}`}>
                  <div className={cn(
                    "p-4 rounded-xl border transition-all",
                    "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800",
                    "hover:border-slate-300 dark:hover:border-slate-700 hover:shadow-sm",
                    "active:scale-95 cursor-pointer"
                  )}>
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex-1">
                        <h3 className="font-semibold text-slate-900 dark:text-white mb-1">
                          {lot.name}
                        </h3>
                        <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1">
                          <MapPin className="w-3 h-3" />
                          {lot.address}
                        </p>
                      </div>
                      <ChevronRight className="w-5 h-5 text-slate-400 dark:text-slate-600 flex-shrink-0" />
                    </div>

                    <div className="flex items-center gap-2 flex-wrap mb-3">
                      <Badge className="text-xs">
                        {PARKING_LOT_TYPES[lot.type]}
                      </Badge>
                      {lot.is_24h && (
                        <Badge variant="secondary" className="text-xs">
                          24/7
                        </Badge>
                      )}
                      {lot.rating > 0 && (
                        <Badge variant="secondary" className="text-xs flex items-center gap-1">
                          <Star className="w-3 h-3 fill-current" />
                          {lot.rating}
                        </Badge>
                      )}
                    </div>

                    <div className="flex items-center justify-between">
                      <div className={cn(
                        "px-3 py-1.5 rounded-lg text-sm font-semibold",
                        getAvailabilityColor(lot.available_spots, lot.total_spots)
                      )}>
                        {lot.available_spots}/{lot.total_spots} Yer
                      </div>
                      <p className="text-sm font-semibold text-slate-900 dark:text-white">
                        {lot.pricing_rules[0]
                          ? `${formatCurrency(lot.pricing_rules[0].amount)}/h`
                          : "-"}
                      </p>
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
