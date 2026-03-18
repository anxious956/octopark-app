"use client";

import { motion } from "framer-motion";
import { ArrowLeft, Star, MapPin, Users, Home, Edit, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { Button, Badge } from "@/components/ui";
import { MOCK_PARKING_LOTS } from "@/lib/mock-data";
import { PARKING_LOT_TYPES, AMENITY_LABELS } from "@/constants";
import { cn } from "@/lib/utils";

export default function LotDetailPage({ params }: { params: { id: string } }) {
  const router = useRouter();
  const lot = MOCK_PARKING_LOTS.find((l) => l.id === params.id);

  if (!lot) {
    return (
      <div className="min-h-dvh bg-slate-50 dark:bg-slate-950 flex items-center justify-center">
        <div className="text-center">
          <p className="text-slate-600 dark:text-slate-400 mb-4">Park alani bulunamadi</p>
          <Button onClick={() => router.back()}>Geri Don</Button>
        </div>
      </div>
    );
  }

  const occupancy = (
    ((lot.total_spots - lot.available_spots) / lot.total_spots) *
    100
  ).toFixed(0);

  return (
    <div className="min-h-dvh bg-slate-50 dark:bg-slate-950">
      {/* Header */}
      <div className="sticky top-0 z-10 bg-white/50 dark:bg-slate-900/50 backdrop-blur-lg border-b border-slate-200 dark:border-slate-800">
        <div className="px-5 pt-6 pb-4 safe-top">
          <button
            onClick={() => router.back()}
            className="flex items-center gap-2 text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 transition-colors mb-4"
          >
            <ArrowLeft className="w-5 h-5" />
            <span className="font-medium">Geri Don</span>
          </button>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            {lot.name}
          </h1>
        </div>
      </div>

      {/* Content */}
      <div className="px-5 py-5 pb-8">
        {/* Basic Info Card */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-5 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5"
        >
          <div className="flex items-start justify-between mb-4">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <Badge>{PARKING_LOT_TYPES[lot.type]}</Badge>
                {lot.is_24h && <Badge variant="secondary">24/7</Badge>}
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1">
                <MapPin className="w-3 h-3" />
                {lot.address}
              </p>
            </div>
            {lot.rating > 0 && (
              <div className="flex items-center gap-1 text-sm font-semibold text-amber-600">
                <Star className="w-4 h-4 fill-current" />
                {lot.rating}
              </div>
            )}
          </div>
        </motion.div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 gap-3 mb-5">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.05 }}
            className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-4"
          >
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-2">
              Toplam Park Yeri
            </p>
            <p className="text-2xl font-bold text-slate-900 dark:text-white">
              {lot.total_spots}
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-4"
          >
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-2">
              Musait Yer
            </p>
            <p className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">
              {lot.available_spots}
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
            className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-4"
          >
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-2">
              Doluluk Orani
            </p>
            <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">
              %{occupancy}
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-4"
          >
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-2">
              Degerlendirme
            </p>
            <p className="text-2xl font-bold text-slate-900 dark:text-white">
              {lot.review_count}
            </p>
          </motion.div>
        </div>

        {/* Amenities */}
        {lot.amenities.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25 }}
            className="mb-5 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5"
          >
            <h3 className="font-semibold text-slate-900 dark:text-white mb-3">
              Olanaklar
            </h3>
            <div className="flex flex-wrap gap-2">
              {lot.amenities.map((amenity) => (
                <Badge key={amenity} variant="secondary">
                  {AMENITY_LABELS[amenity]}
                </Badge>
              ))}
            </div>
          </motion.div>
        )}

        {/* Pricing */}
        {lot.pricing_rules.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="mb-5 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5"
          >
            <h3 className="font-semibold text-slate-900 dark:text-white mb-3">
              Fiyatlandirma
            </h3>
            <div className="space-y-2">
              {lot.pricing_rules.map((rule) => (
                <div
                  key={rule.id}
                  className="flex items-center justify-between p-3 rounded-lg bg-slate-50 dark:bg-slate-800"
                >
                  <span className="font-medium text-slate-900 dark:text-white">
                    {rule.name}
                  </span>
                  <span className="font-mono font-semibold text-blue-600 dark:text-blue-400">
                    {rule.amount} TL
                  </span>
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {/* Actions */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35 }}
          className="flex gap-3"
        >
          <Button variant="outline" className="flex-1 gap-2">
            <Edit className="w-4 h-4" />
            Duzenle
          </Button>
          <Button variant="outline" className="flex-1 gap-2" disabled>
            <Trash2 className="w-4 h-4" />
            Sil
          </Button>
        </motion.div>
      </div>
    </div>
  );
}
