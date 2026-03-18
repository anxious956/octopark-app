"use client";

import { motion, AnimatePresence } from "framer-motion";
import { X, RotateCcw, Check } from "lucide-react";
import { Button, Badge } from "@/components/ui";
import { useMapStore } from "@/stores/map-store";
import { PARKING_LOT_TYPES, AMENITY_LABELS } from "@/constants";
import { cn } from "@/lib/utils";
import type { ParkingLotType, Amenity } from "@/types";

interface FilterPanelProps {
  isOpen: boolean;
  onClose: () => void;
}

const LOT_TYPES: { value: ParkingLotType; label: string }[] = [
  { value: "garage", label: "Kapali Garaj" },
  { value: "open_lot", label: "Acik Otopark" },
  { value: "street", label: "Yol Kenari" },
  { value: "underground", label: "Yeralti" },
];

const AMENITIES: { value: Amenity; label: string }[] = [
  { value: "ev_charging", label: "EV Sarj" },
  { value: "covered", label: "Kapali Alan" },
  { value: "security", label: "Guvenlik" },
  { value: "disabled_access", label: "Engelli Erisimi" },
  { value: "valet", label: "Vale" },
  { value: "car_wash", label: "Araba Yikama" },
];

const DISTANCE_OPTIONS = [1, 2, 3, 5, 10] as const;
const RATING_OPTIONS = [0, 3, 3.5, 4, 4.5] as const;

export function FilterPanel({ isOpen, onClose }: FilterPanelProps) {
  const filters = useMapStore((s) => s.filters);
  const setFilters = useMapStore((s) => s.setFilters);
  const resetFilters = useMapStore((s) => s.resetFilters);

  const toggleType = (type: ParkingLotType) => {
    const types = filters.types.includes(type)
      ? filters.types.filter((t) => t !== type)
      : [...filters.types, type];
    setFilters({ types });
  };

  const toggleAmenity = (amenity: Amenity) => {
    const amenities = filters.amenities.includes(amenity)
      ? filters.amenities.filter((a) => a !== amenity)
      : [...filters.amenities, amenity];
    setFilters({ amenities });
  };

  const activeFilterCount =
    filters.types.length +
    filters.amenities.length +
    (filters.maxDistance !== 5 ? 1 : 0) +
    (filters.minRating > 0 ? 1 : 0) +
    (filters.availableOnly ? 1 : 0);

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 bg-black/30"
            onClick={onClose}
          />

          <motion.div
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
            className="fixed bottom-0 left-0 right-0 z-50 bg-white dark:bg-surface-dark rounded-t-3xl shadow-2xl max-h-[85vh] overflow-hidden safe-bottom"
          >
            {/* Handle */}
            <div className="flex justify-center pt-3 pb-1">
              <div className="w-9 h-1 rounded-full bg-slate-300 dark:bg-slate-600" />
            </div>

            {/* Header */}
            <div className="flex items-center justify-between px-5 py-3 border-b border-border-default dark:border-border-dark">
              <div className="flex items-center gap-2">
                <h3 className="text-lg font-bold text-text-primary dark:text-text-dark-primary">
                  Filtreler
                </h3>
                {activeFilterCount > 0 && (
                  <Badge variant="primary" size="sm">
                    {activeFilterCount}
                  </Badge>
                )}
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    resetFilters();
                  }}
                  className="text-xs font-medium text-primary hover:text-primary-hover transition-colors px-2 py-1"
                >
                  Sifirla
                </button>
                <button
                  onClick={onClose}
                  className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
                  aria-label="Kapat"
                >
                  <X className="w-4 h-4 text-text-tertiary" />
                </button>
              </div>
            </div>

            {/* Content */}
            <div className="px-5 py-4 overflow-y-auto max-h-[calc(85vh-8rem)] space-y-6">
              {/* Available Only */}
              <div>
                <button
                  onClick={() =>
                    setFilters({ availableOnly: !filters.availableOnly })
                  }
                  className={cn(
                    "w-full flex items-center justify-between p-3.5 rounded-xl border-2 transition-all",
                    filters.availableOnly
                      ? "border-primary bg-primary/5 dark:bg-primary/10"
                      : "border-border-default dark:border-border-dark"
                  )}
                >
                  <span className="text-sm font-medium text-text-primary dark:text-text-dark-primary">
                    Sadece musait park yerleri
                  </span>
                  <div
                    className={cn(
                      "w-5 h-5 rounded-md flex items-center justify-center transition-all",
                      filters.availableOnly
                        ? "bg-primary text-white"
                        : "bg-slate-100 dark:bg-slate-700"
                    )}
                  >
                    {filters.availableOnly && <Check className="w-3 h-3" />}
                  </div>
                </button>
              </div>

              {/* Parking Type */}
              <div>
                <h4 className="text-sm font-semibold text-text-primary dark:text-text-dark-primary mb-3">
                  Park Yeri Turu
                </h4>
                <div className="grid grid-cols-2 gap-2">
                  {LOT_TYPES.map((type) => {
                    const isSelected = filters.types.includes(type.value);
                    return (
                      <button
                        key={type.value}
                        onClick={() => toggleType(type.value)}
                        className={cn(
                          "flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl border-2 text-sm font-medium transition-all",
                          isSelected
                            ? "border-primary bg-primary/5 text-primary dark:bg-primary/10"
                            : "border-border-default dark:border-border-dark text-text-secondary dark:text-text-dark-secondary hover:border-text-tertiary"
                        )}
                      >
                        {type.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Distance */}
              <div>
                <h4 className="text-sm font-semibold text-text-primary dark:text-text-dark-primary mb-3">
                  Maksimum Mesafe
                </h4>
                <div className="flex gap-2">
                  {DISTANCE_OPTIONS.map((d) => (
                    <button
                      key={d}
                      onClick={() => setFilters({ maxDistance: d })}
                      className={cn(
                        "flex-1 py-2.5 rounded-xl border-2 text-sm font-medium transition-all",
                        filters.maxDistance === d
                          ? "border-primary bg-primary/5 text-primary dark:bg-primary/10"
                          : "border-border-default dark:border-border-dark text-text-secondary dark:text-text-dark-secondary"
                      )}
                    >
                      {d} km
                    </button>
                  ))}
                </div>
              </div>

              {/* Min Rating */}
              <div>
                <h4 className="text-sm font-semibold text-text-primary dark:text-text-dark-primary mb-3">
                  Minimum Puan
                </h4>
                <div className="flex gap-2">
                  {RATING_OPTIONS.map((r) => (
                    <button
                      key={r}
                      onClick={() => setFilters({ minRating: r })}
                      className={cn(
                        "flex-1 py-2.5 rounded-xl border-2 text-sm font-medium transition-all",
                        filters.minRating === r
                          ? "border-primary bg-primary/5 text-primary dark:bg-primary/10"
                          : "border-border-default dark:border-border-dark text-text-secondary dark:text-text-dark-secondary"
                      )}
                    >
                      {r === 0 ? "Tumu" : `${r}+`}
                    </button>
                  ))}
                </div>
              </div>

              {/* Amenities */}
              <div>
                <h4 className="text-sm font-semibold text-text-primary dark:text-text-dark-primary mb-3">
                  Olanaklar
                </h4>
                <div className="flex flex-wrap gap-2">
                  {AMENITIES.map((amenity) => {
                    const isSelected = filters.amenities.includes(amenity.value);
                    return (
                      <button
                        key={amenity.value}
                        onClick={() => toggleAmenity(amenity.value)}
                        className={cn(
                          "flex items-center gap-1.5 px-3 py-2 rounded-xl border-2 text-sm font-medium transition-all",
                          isSelected
                            ? "border-primary bg-primary/5 text-primary dark:bg-primary/10"
                            : "border-border-default dark:border-border-dark text-text-secondary dark:text-text-dark-secondary"
                        )}
                      >
                        {amenity.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="px-5 py-4 border-t border-border-default dark:border-border-dark">
              <Button
                variant="primary"
                size="lg"
                fullWidth
                onClick={onClose}
                className="shadow-lg shadow-primary/20"
              >
                Sonuclari Goster
              </Button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
