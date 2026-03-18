"use client";

import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search,
  MapPin,
  Star,
  Navigation,
  Clock,
  ChevronRight,
  SlidersHorizontal,
  Zap,
  Shield,
  Home,
  Car,
  Accessibility,
  Droplets,
  X,
} from "lucide-react";
import Link from "next/link";
import { EmptyState } from "@/components/ui";
import { MOCK_PARKING_LOTS } from "@/lib/mock-data";
import { PARKING_LOT_TYPES, AMENITY_LABELS } from "@/constants";
import {
  cn,
  formatCurrency,
  formatDistance,
  getOccupancyLevel,
  calculateDistance,
} from "@/lib/utils";
import { useMapStore } from "@/stores/map-store";
import type { Amenity, ParkingLotType } from "@/types";

const AMENITY_ICONS: Record<Amenity, typeof Zap> = {
  ev_charging: Zap,
  covered: Home,
  security: Shield,
  disabled_access: Accessibility,
  valet: Car,
  car_wash: Droplets,
};

type SortBy = "distance" | "price" | "rating" | "availability";

const SORT_OPTIONS: { value: SortBy; label: string }[] = [
  { value: "distance", label: "Mesafe" },
  { value: "price", label: "Fiyat" },
  { value: "rating", label: "Puan" },
  { value: "availability", label: "Musaitlik" },
];

const ALL_AMENITIES: Amenity[] = ["ev_charging", "covered", "security", "disabled_access", "valet", "car_wash"];
const ALL_TYPES: ParkingLotType[] = ["garage", "open_lot", "street", "underground"];
const PRICE_RANGES = [
  { label: "Tumu", min: 0, max: Infinity },
  { label: "0-40 TL", min: 0, max: 40 },
  { label: "40-60 TL", min: 40, max: 60 },
  { label: "60-80 TL", min: 60, max: 80 },
  { label: "80+ TL", min: 80, max: Infinity },
];


export default function SearchPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<SortBy>("distance");
  const [showFilters, setShowFilters] = useState(false);
  const [selectedTypes, setSelectedTypes] = useState<ParkingLotType[]>([]);
  const [selectedAmenities, setSelectedAmenities] = useState<Amenity[]>([]);
  const [priceRange, setPriceRange] = useState(0);
  const [availableOnly, setAvailableOnly] = useState(false);
  const userLocation = useMapStore((s) => s.userLocation);

  const activeFilterCount =
    selectedTypes.length + selectedAmenities.length + (priceRange > 0 ? 1 : 0) + (availableOnly ? 1 : 0);

  const toggleType = (type: ParkingLotType) =>
    setSelectedTypes((prev) => (prev.includes(type) ? prev.filter((t) => t !== type) : [...prev, type]));

  const toggleAmenity = (amenity: Amenity) =>
    setSelectedAmenities((prev) => (prev.includes(amenity) ? prev.filter((a) => a !== amenity) : [...prev, amenity]));

  const clearFilters = () => {
    setSelectedTypes([]);
    setSelectedAmenities([]);
    setPriceRange(0);
    setAvailableOnly(false);
  };

  const lots = useMemo(() => {
    const refLat = userLocation?.latitude ?? 41.0082;
    const refLng = userLocation?.longitude ?? 28.9784;

    let filtered = MOCK_PARKING_LOTS.map((lot) => ({
      ...lot,
      distance: calculateDistance(refLat, refLng, lot.latitude, lot.longitude),
      hourlyRate: lot.pricing_rules.find((r) => r.type === "hourly")?.amount ?? 0,
    }));

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (lot) => lot.name.toLowerCase().includes(q) || lot.address.toLowerCase().includes(q) || lot.district?.toLowerCase().includes(q)
      );
    }
    if (selectedTypes.length > 0) filtered = filtered.filter((lot) => selectedTypes.includes(lot.type));
    if (selectedAmenities.length > 0) filtered = filtered.filter((lot) => selectedAmenities.every((a) => lot.amenities.includes(a)));
    if (priceRange > 0) {
      const range = PRICE_RANGES[priceRange];
      filtered = filtered.filter((lot) => lot.hourlyRate >= range.min && lot.hourlyRate <= range.max);
    }
    if (availableOnly) filtered = filtered.filter((lot) => lot.available_spots > 0);

    switch (sortBy) {
      case "distance": filtered.sort((a, b) => a.distance - b.distance); break;
      case "price": filtered.sort((a, b) => a.hourlyRate - b.hourlyRate); break;
      case "rating": filtered.sort((a, b) => b.rating - a.rating); break;
      case "availability": filtered.sort((a, b) => b.available_spots - a.available_spots); break;
    }
    return filtered;
  }, [searchQuery, sortBy, userLocation, selectedTypes, selectedAmenities, priceRange, availableOnly]);

  return (
    <div className="min-h-dvh bg-bg-light dark:bg-bg-dark">
      {/* Sticky Header */}
      <div className="sticky top-0 z-10 bg-white/80 dark:bg-slate-900/80 backdrop-blur-2xl safe-top">
        <div className="px-5 pt-4 pb-3">
          <h1 className="text-[20px] font-bold text-text-primary dark:text-text-dark-primary tracking-tight mb-3">Park Yeri Ara</h1>

          {/* Search input */}
          <div className="relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-[18px] h-[18px] text-text-tertiary pointer-events-none" />
            <input
              type="text"
              placeholder="Otopark adi, adres veya bolge..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full h-[44px] pl-10 pr-10 rounded-xl bg-slate-100 dark:bg-slate-800 text-[14px] text-text-primary dark:text-text-dark-primary placeholder:text-text-tertiary border-2 border-transparent focus:border-primary/30 outline-none transition-all"
            />
            {searchQuery && (
              <button onClick={() => setSearchQuery("")} className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 rounded-full bg-slate-300 dark:bg-slate-600 flex items-center justify-center active:scale-90">
                <X className="w-3 h-3 text-white" />
              </button>
            )}
          </div>

          {/* Sort + Filter */}
          <div className="flex items-center gap-2 mt-2.5">
            <div className="flex gap-1.5 flex-1 overflow-x-auto scrollbar-none">
              {SORT_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  onClick={() => setSortBy(opt.value)}
                  className={cn(
                    "px-3 py-[6px] rounded-full text-[12px] font-medium whitespace-nowrap transition-all active:scale-95",
                    sortBy === opt.value
                      ? "bg-text-primary dark:bg-text-dark-primary text-white dark:text-bg-dark"
                      : "bg-slate-100 dark:bg-slate-800 text-text-secondary dark:text-text-dark-secondary"
                  )}
                >
                  {opt.label}
                </button>
              ))}
            </div>
            <button
              onClick={() => setShowFilters(!showFilters)}
              className={cn(
                "relative flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center transition-all active:scale-90",
                showFilters ? "bg-primary text-white" : "bg-slate-100 dark:bg-slate-800 text-text-secondary"
              )}
              aria-label="Filtreler"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              {activeFilterCount > 0 && (
                <span className="absolute -top-1 -right-1 w-3.5 h-3.5 rounded-full bg-danger text-white text-[8px] font-bold flex items-center justify-center">{activeFilterCount}</span>
              )}
            </button>
          </div>
        </div>

        {/* Filter panel */}
        <AnimatePresence>
          {showFilters && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.2 }}
              className="overflow-hidden"
            >
              <div className="px-5 py-3 space-y-3 border-t border-slate-100 dark:border-slate-800">
                <div className="flex items-center justify-between">
                  <span className="text-[13px] font-medium text-text-primary dark:text-text-dark-primary">Sadece musait</span>
                  <button
                    onClick={() => setAvailableOnly(!availableOnly)}
                    className={cn("w-[42px] h-[26px] rounded-full transition-colors relative", availableOnly ? "bg-primary" : "bg-slate-200 dark:bg-slate-700")}
                  >
                    <motion.div animate={{ x: availableOnly ? 18 : 3 }} transition={{ type: "spring", stiffness: 400, damping: 25 }} className="absolute top-[3px] w-5 h-5 rounded-full bg-white shadow-sm" />
                  </button>
                </div>

                <div>
                  <p className="text-[11px] font-semibold text-text-tertiary uppercase tracking-wider mb-1.5">Fiyat</p>
                  <div className="flex flex-wrap gap-1.5">
                    {PRICE_RANGES.map((range, idx) => (
                      <button key={range.label} onClick={() => setPriceRange(idx)} className={cn("px-2.5 py-1.5 rounded-lg text-[11px] font-medium transition-all active:scale-95", priceRange === idx ? "bg-primary/10 text-primary border border-primary/30" : "bg-slate-50 dark:bg-slate-800 text-text-secondary border border-transparent")}>{range.label}</button>
                    ))}
                  </div>
                </div>

                <div>
                  <p className="text-[11px] font-semibold text-text-tertiary uppercase tracking-wider mb-1.5">Tur</p>
                  <div className="flex flex-wrap gap-1.5">
                    {ALL_TYPES.map((type) => (
                      <button key={type} onClick={() => toggleType(type)} className={cn("px-2.5 py-1.5 rounded-lg text-[11px] font-medium transition-all active:scale-95", selectedTypes.includes(type) ? "bg-primary/10 text-primary border border-primary/30" : "bg-slate-50 dark:bg-slate-800 text-text-secondary border border-transparent")}>{PARKING_LOT_TYPES[type]}</button>
                    ))}
                  </div>
                </div>

                <div>
                  <p className="text-[11px] font-semibold text-text-tertiary uppercase tracking-wider mb-1.5">Olanaklar</p>
                  <div className="flex flex-wrap gap-1.5">
                    {ALL_AMENITIES.map((amenity) => {
                      const Icon = AMENITY_ICONS[amenity];
                      return (
                        <button key={amenity} onClick={() => toggleAmenity(amenity)} className={cn("flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-medium transition-all active:scale-95", selectedAmenities.includes(amenity) ? "bg-primary/10 text-primary border border-primary/30" : "bg-slate-50 dark:bg-slate-800 text-text-secondary border border-transparent")}>
                          <Icon className="w-3 h-3" />
                          {AMENITY_LABELS[amenity]}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {activeFilterCount > 0 && (
                  <button onClick={clearFilters} className="flex items-center gap-1 text-[12px] font-medium text-danger active:scale-95 transition-transform"><X className="w-3 h-3" />Temizle ({activeFilterCount})</button>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
        <div className="h-px bg-black/5 dark:bg-white/5" />
      </div>

      {/* Results */}
      <div className="px-5 py-3">
        <p className="text-[11px] text-text-tertiary mb-2 font-medium">{lots.length} sonuc</p>
        {lots.length === 0 ? (
          <EmptyState icon={<Search className="w-6 h-6" />} title="Sonuc Bulunamadi" description="Farkli bir arama terimi veya filtre deneyin." />
        ) : (
          <div className="space-y-1.5">
            {lots.map((lot, i) => {
              const level = getOccupancyLevel(lot.available_spots, lot.total_spots);
              const dotColor = { available: "bg-emerald-500", limited: "bg-amber-500", full: "bg-red-500" }[level];
              const spotColor = { available: "text-emerald-600 dark:text-emerald-400", limited: "text-amber-600 dark:text-amber-400", full: "text-red-600 dark:text-red-400" }[level];

              return (
                <motion.div key={lot.id} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.02 }}>
                  <Link href={`/reserve/${lot.id}`}>
                    <div className="px-3.5 py-3 rounded-2xl bg-white dark:bg-slate-800/40 active:bg-slate-50 dark:active:bg-slate-800 active:scale-[0.98] transition-all">
                      <div className="flex items-center gap-3">
                        {/* Spots */}
                        <div className="w-11 h-11 rounded-xl bg-slate-50 dark:bg-slate-800 flex flex-col items-center justify-center flex-shrink-0">
                          <span className={cn("text-[15px] font-bold font-mono leading-none tabular-nums", spotColor)}>{lot.available_spots}</span>
                          <span className="text-[7px] font-medium text-text-tertiary mt-0.5">bos</span>
                        </div>

                        {/* Info */}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-1.5 mb-0.5">
                            <h3 className="text-[14px] font-semibold text-text-primary dark:text-text-dark-primary truncate">{lot.name}</h3>
                            <div className={cn("w-1.5 h-1.5 rounded-full flex-shrink-0", dotColor)} />
                          </div>
                          <div className="flex items-center gap-2 text-[11px] text-text-tertiary">
                            {lot.rating > 0 && (
                              <span className="flex items-center gap-0.5"><Star className="w-3 h-3 text-amber fill-amber" />{lot.rating.toFixed(1)}</span>
                            )}
                            <span className="flex items-center gap-0.5"><Navigation className="w-3 h-3" />{formatDistance(lot.distance)}</span>
                            {lot.is_24h && <span>7/24</span>}
                          </div>
                        </div>

                        {/* Price + arrow */}
                        <div className="flex items-center gap-1 flex-shrink-0">
                          <div className="text-right">
                            <span className="text-[14px] font-bold font-mono text-text-primary dark:text-text-dark-primary tabular-nums">{formatCurrency(lot.hourlyRate)}</span>
                            <span className="text-[10px] text-text-tertiary">/sa</span>
                          </div>
                          <ChevronRight className="w-4 h-4 text-text-tertiary" />
                        </div>
                      </div>
                    </div>
                  </Link>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
