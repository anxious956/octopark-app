"use client";

import { motion } from "framer-motion";
import { Plus, Clock } from "lucide-react";
import Link from "next/link";
import { Button, Badge } from "@/components/ui";
import { MOCK_PARKING_LOTS } from "@/lib/mock-data";
import { cn } from "@/lib/utils";

const PRICING_TYPE_LABELS = {
  hourly: "Saatlik",
  daily: "Gunluk",
  flat: "Sabit",
  dynamic: "Dinamik",
};

export default function PricingPage() {
  const myLots = MOCK_PARKING_LOTS.slice(0, 4);

  // Flatten pricing rules from all lots
  const allRules = myLots.flatMap((lot) =>
    lot.pricing_rules.map((rule) => ({
      ...rule,
      lot_name: lot.name,
      lot_id: lot.id,
    }))
  );

  const groupedByLot = myLots.map((lot) => ({
    lot,
    rules: lot.pricing_rules,
  }));

  return (
    <div className="min-h-dvh bg-slate-50 dark:bg-slate-950">
      {/* Header */}
      <div className="sticky top-0 z-10 bg-white/50 dark:bg-slate-900/50 backdrop-blur-lg border-b border-slate-200 dark:border-slate-800">
        <div className="px-5 pt-6 pb-4 safe-top">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
              Fiyatlandirma
            </h1>
            <Button className="gap-2" size="sm">
              <Plus className="w-4 h-4" />
              Kural Ekle
            </Button>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="px-5 py-5 pb-8">
        {groupedByLot.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-slate-500 dark:text-slate-400 mb-4">
              Henuz bir fiyatlandirma kurali eklemediniz
            </p>
            <Button>Kural Ekle</Button>
          </div>
        ) : (
          <div className="space-y-5">
            {groupedByLot.map((group, i) => (
              <motion.div
                key={group.lot.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
              >
                <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5">
                  <Link href={`/lots/${group.lot.id}`}>
                    <h3 className="font-semibold text-slate-900 dark:text-white mb-4 hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
                      {group.lot.name}
                    </h3>
                  </Link>

                  <div className="space-y-2">
                    {group.rules.map((rule) => (
                      <div
                        key={rule.id}
                        className={cn(
                          "p-4 rounded-lg border transition-all",
                          "bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700",
                          "hover:border-slate-300 dark:hover:border-slate-600"
                        )}
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <p className="font-semibold text-slate-900 dark:text-white">
                                {rule.name}
                              </p>
                              <Badge className="text-xs">
                                {PRICING_TYPE_LABELS[rule.type]}
                              </Badge>
                            </div>
                            {rule.min_duration_minutes && (
                              <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1">
                                <Clock className="w-3 h-3" />
                                Min. {rule.min_duration_minutes} dk
                              </p>
                            )}
                          </div>
                          <p className="font-mono font-bold text-blue-600 dark:text-blue-400 text-lg">
                            {rule.amount} TL
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
