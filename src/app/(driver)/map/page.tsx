"use client";

import { useEffect, useCallback, useMemo, useState, useRef } from "react";
import dynamic from "next/dynamic";
import { motion, AnimatePresence, useDragControls, type PanInfo } from "framer-motion";
import {
  SlidersHorizontal,
  Moon,
  Sun,
  Loader2,
  MapPin,
  Star,
  Navigation,
  ChevronRight,
  Clock,
  Zap,
  Shield,
  Home,
  Car,
  Accessibility,
  Droplets,
  ChevronUp,
  Sparkles,
  X,
} from "lucide-react";
import Link from "next/link";
import { SearchBar } from "@/components/map/search-bar";
import { FilterPanel } from "@/components/map/filter-panel";
import { DistrictSelector } from "@/components/map/district-selector";
import { SkeletonMap, Badge, Button } from "@/components/ui";
import { useMapStore } from "@/stores/map-store";
import { useAiStore } from "@/stores/ai-store";
import { useGeolocation } from "@/hooks/use-geolocation";
import { MOCK_PARKING_LOTS } from "@/lib/mock-data";
import { ISTANBUL_DISTRICTS, PARKING_LOT_TYPES, AMENITY_LABELS } from "@/constants";
import {
  cn,
  formatCurrency,
  formatDistance,
  getOccupancyLevel,
} from "@/lib/utils";
import type { ParkingLot, Amenity } from "@/types";

const ParkingMap = dynamic(
  () =>
    import("@/components/map/parking-map").then((mod) => ({
      default: mod.ParkingMap,
    })),
  {
    ssr: false,
    loading: () => <SkeletonMap />,
  }
);

const AMENITY_ICONS: Record<Amenity, typeof Zap> = {
  ev_charging: Zap,
  covered: Home,
  security: Shield,
  disabled_access: Accessibility,
  valet: Car,
  car_wash: Droplets,
};

function calcDistance(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

type SheetState = "peek" | "half" | "full";

export default function MapPage() {
  const {
    userLocation,
    setUserLocation,
    selectedLot,
    setSelectedLot,
    selectedDistrict,
    setSelectedDistrict,
    isFilterOpen,
    setFilterOpen,
    isDarkMapMode,
    setDarkMapMode,
    setViewState,
    filters,
    viewState,
  } = useMapStore();

  const toggleAiOpen = useAiStore((s) => s.toggleOpen);
  const geo = useGeolocation();
  const [sheetState, setSheetState] = useState<SheetState>("peek");
  const dragControls = useDragControls();

  useEffect(() => {
    if (geo.latitude && geo.longitude) {
      setUserLocation({ latitude: geo.latitude, longitude: geo.longitude });
    }
  }, [geo.latitude, geo.longitude, setUserLocation]);

  const handleDistrictSelect = useCallback(
    (districtId: string) => {
      setSelectedDistrict(districtId);
      setSelectedLot(null);

      const district = ISTANBUL_DISTRICTS.find((d) => d.id === districtId);
      if (district) {
        setViewState({
          latitude: district.latitude,
          longitude: district.longitude,
          zoom: district.zoom,
        });
      }
    },
    [setSelectedDistrict, setSelectedLot, setViewState]
  );

  const filteredLots = useMemo(() => {
    const refLat = userLocation?.latitude ?? viewState.latitude;
    const refLng = userLocation?.longitude ?? viewState.longitude;

    return MOCK_PARKING_LOTS.map((lot) => ({
      ...lot,
      distance: calcDistance(refLat, refLng, lot.latitude, lot.longitude),
      hourlyRate:
        lot.pricing_rules.find((r) => r.type === "hourly")?.amount ?? 0,
    }))
      .filter((lot) => {
        if (selectedDistrict !== "all") {
          const district = ISTANBUL_DISTRICTS.find(
            (d) => d.id === selectedDistrict
          );
          if (district) {
            const matchesDistrict =
              lot.district?.toLowerCase() === district.name.toLowerCase() ||
              lot.district?.toLowerCase() === district.id.toLowerCase();
            if (!matchesDistrict) return false;
          }
        }
        if (filters.availableOnly && lot.available_spots === 0) return false;
        if (filters.types.length > 0 && !filters.types.includes(lot.type))
          return false;
        if (
          filters.amenities.length > 0 &&
          !filters.amenities.some((a) => lot.amenities.includes(a))
        )
          return false;
        if (filters.minRating > 0 && lot.rating < filters.minRating)
          return false;
        return true;
      })
      .sort((a, b) => a.distance - b.distance);
  }, [
    userLocation,
    viewState.latitude,
    viewState.longitude,
    filters,
    selectedDistrict,
  ]);

  const handleSelectLot = useCallback(
    (lot: ParkingLot & { distance?: number }) => {
      setSelectedLot(lot);
      setSheetState("half");
    },
    [setSelectedLot]
  );

  const handleCloseDetail = useCallback(() => {
    setSelectedLot(null);
    setSheetState("peek");
  }, [setSelectedLot]);

  const activeFilterCount =
    filters.types.length +
    filters.amenities.length +
    (filters.minRating > 0 ? 1 : 0);

  // Sheet snap positions - tuned for phone
  const sheetYValues: Record<SheetState, string> = {
    peek: "calc(100dvh - 200px)",
    half: "50%",
    full: "80px",
  };

  const handleDragEnd = useCallback(
    (_: unknown, info: PanInfo) => {
      const velocity = info.velocity.y;
      const offset = info.offset.y;

      if (velocity > 400 || offset > 80) {
        if (sheetState === "full") setSheetState("half");
        else setSheetState("peek");
      } else if (velocity < -400 || offset < -80) {
        if (sheetState === "peek") setSheetState("half");
        else setSheetState("full");
      }
    },
    [sheetState]
  );

  return (
    <div className="relative h-dvh w-full overflow-hidden bg-bg-light dark:bg-bg-dark" style={{ isolation: "isolate" }}>
      {/* Map — z-0, isolated stacking context */}
      <ParkingMap
        lots={filteredLots}
        onSelectLot={handleSelectLot}
        isLoading={geo.isLoading}
      />

      {/* Top controls overlay */}
      <div className="absolute top-0 left-0 right-0 z-20 pointer-events-none">
        <div className="status-bar-spacer" />
        <div className="px-4 pt-2 pb-1 pointer-events-auto">
          {/* Search bar + action buttons */}
          <div className="flex items-center gap-2">
            <div className="flex-1">
              <SearchBar />
            </div>

            <motion.button
              whileTap={{ scale: 0.9 }}
              onClick={() => setFilterOpen(true)}
              className="relative w-10 h-10 rounded-[14px] bg-white/95 dark:bg-surface-dark/95 backdrop-blur-lg shadow-md flex items-center justify-center"
              aria-label="Filtreler"
            >
              <SlidersHorizontal className="w-[18px] h-[18px] text-text-secondary dark:text-text-dark-secondary" />
              {activeFilterCount > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-primary text-white text-[9px] font-bold flex items-center justify-center shadow-sm">
                  {activeFilterCount}
                </span>
              )}
            </motion.button>

            <motion.button
              whileTap={{ scale: 0.9 }}
              onClick={() => setDarkMapMode(!isDarkMapMode)}
              className="w-10 h-10 rounded-[14px] bg-white/95 dark:bg-surface-dark/95 backdrop-blur-lg shadow-md flex items-center justify-center"
              aria-label={isDarkMapMode ? "Aydinlik mod" : "Karanlik mod"}
            >
              {isDarkMapMode ? (
                <Sun className="w-[18px] h-[18px] text-amber" />
              ) : (
                <Moon className="w-[18px] h-[18px] text-text-secondary" />
              )}
            </motion.button>
          </div>

          {/* District chips */}
          <div className="mt-2">
            <DistrictSelector onSelectDistrict={handleDistrictSelect} />
          </div>
        </div>
      </div>

      {/* AI FAB */}
      <motion.button
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: 0.8, type: "spring", stiffness: 260, damping: 20 }}
        whileTap={{ scale: 0.85 }}
        onClick={toggleAiOpen}
        className="fixed z-25 right-4 w-11 h-11 rounded-full bg-gradient-to-br from-primary to-blue-600 shadow-lg shadow-primary/30 flex items-center justify-center"
        style={{ bottom: sheetState === "peek" ? "220px" : sheetState === "half" ? "55%" : "calc(100dvh - 70px)" }}
        aria-label="AI Park Asistani"
      >
        <Sparkles className="w-[18px] h-[18px] text-white" />
      </motion.button>

      {/* Geo loading pill */}
      {geo.isLoading && (
        <div className="absolute top-28 left-1/2 -translate-x-1/2 z-20">
          <div className="flex items-center gap-2 bg-white/95 dark:bg-surface-dark/95 backdrop-blur-lg px-3.5 py-2 rounded-full shadow-md">
            <Loader2 className="w-3.5 h-3.5 animate-spin text-primary" />
            <span className="text-[12px] text-text-secondary dark:text-text-dark-secondary font-medium">
              Konum aliniyor...
            </span>
          </div>
        </div>
      )}

      {/* Geo error pill */}
      {geo.error && !geo.isLoading && (
        <div className="absolute top-28 left-1/2 -translate-x-1/2 z-20">
          <button
            onClick={geo.requestLocation}
            className="flex items-center gap-2 bg-white/95 dark:bg-surface-dark/95 backdrop-blur-lg px-3.5 py-2 rounded-full shadow-md active:scale-95 transition-transform"
          >
            <span className="text-[12px] text-amber font-medium">{geo.error}</span>
            <span className="text-[12px] text-primary font-semibold">Tekrar Dene</span>
          </button>
        </div>
      )}

      {/* Bottom Sheet */}
      <motion.div
        initial={false}
        animate={{ top: sheetYValues[sheetState] }}
        transition={{ type: "spring", stiffness: 300, damping: 32 }}
        drag="y"
        dragControls={dragControls}
        dragConstraints={{ top: 0, bottom: 0 }}
        dragElastic={{ top: 0.05, bottom: 0.2 }}
        onDragEnd={handleDragEnd}
        className="fixed left-0 right-0 bottom-0 z-30 bg-white dark:bg-surface-dark rounded-t-[20px] shadow-[0_-4px_30px_rgba(0,0,0,0.08)] dark:shadow-[0_-4px_30px_rgba(0,0,0,0.4)] overflow-hidden"
        style={{ touchAction: "none" }}
      >
        {/* Drag handle */}
        <div
          className="flex justify-center pt-2 pb-1.5 cursor-grab active:cursor-grabbing"
          onPointerDown={(e) => dragControls.start(e)}
        >
          <div className="w-9 h-[3px] rounded-full bg-slate-300 dark:bg-slate-600" />
        </div>

        {/* Sheet header */}
        <div className="px-4 pb-2">
          {selectedLot ? (
            <SelectedLotDetail
              lot={selectedLot as ParkingLot & { distance?: number; pricing_rules?: Array<{ amount: number; type: string }>; hourlyRate?: number }}
              onClose={handleCloseDetail}
            />
          ) : (
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-[15px] font-bold text-text-primary dark:text-text-dark-primary">
                  Yakininizdaki Otoparklar
                </h2>
                <p className="text-[11px] text-text-tertiary mt-0.5">
                  {filteredLots.length} otopark
                  {selectedDistrict !== "all" && (
                    <span className="text-primary font-medium"> &middot; {ISTANBUL_DISTRICTS.find((d) => d.id === selectedDistrict)?.name}</span>
                  )}
                </p>
              </div>
              <button
                onClick={() => setSheetState(sheetState === "peek" ? "half" : "peek")}
                className="w-7 h-7 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center active:scale-90 transition-transform"
              >
                <ChevronUp className={cn("w-3.5 h-3.5 text-text-tertiary transition-transform duration-300", sheetState !== "peek" && "rotate-180")} />
              </button>
            </div>
          )}
        </div>

        {/* Lot list */}
        {!selectedLot && (
          <div className="overflow-y-auto overscroll-contain momentum-scroll px-4 pb-[calc(5rem+env(safe-area-inset-bottom))]" style={{ maxHeight: "calc(100dvh - 160px)" }}>
            <div className="space-y-1.5 pt-0.5">
              {filteredLots.map((lot, i) => {
                const level = getOccupancyLevel(lot.available_spots, lot.total_spots);
                const statusColors = {
                  available: { dot: "bg-emerald-500", text: "text-emerald-600 dark:text-emerald-400" },
                  limited: { dot: "bg-amber-500", text: "text-amber-600 dark:text-amber-400" },
                  full: { dot: "bg-red-500", text: "text-red-600 dark:text-red-400" },
                };
                const sc = statusColors[level];

                return (
                  <motion.button
                    key={lot.id}
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.02 }}
                    onClick={() => handleSelectLot(lot)}
                    className="w-full text-left px-3 py-2.5 rounded-2xl active:bg-slate-50 dark:active:bg-slate-800/60 active:scale-[0.98] transition-all"
                  >
                    <div className="flex items-center gap-3">
                      {/* Availability indicator */}
                      <div className="w-11 h-11 rounded-xl bg-slate-100 dark:bg-slate-800 flex flex-col items-center justify-center flex-shrink-0">
                        <span className={cn("text-[15px] font-bold font-mono leading-none tabular-nums", sc.text)}>
                          {lot.available_spots}
                        </span>
                        <span className="text-[7px] font-medium text-text-tertiary mt-0.5">bos</span>
                      </div>

                      {/* Info */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-1.5 mb-0.5">
                          <h3 className="text-[14px] font-semibold text-text-primary dark:text-text-dark-primary truncate">{lot.name}</h3>
                          <div className={cn("w-1.5 h-1.5 rounded-full flex-shrink-0", sc.dot)} />
                        </div>
                        <div className="flex items-center gap-2 text-[11px] text-text-tertiary">
                          {lot.rating > 0 && (
                            <span className="flex items-center gap-0.5">
                              <Star className="w-3 h-3 text-amber fill-amber" />
                              {lot.rating.toFixed(1)}
                            </span>
                          )}
                          <span className="flex items-center gap-0.5">
                            <Navigation className="w-3 h-3" />
                            {formatDistance(lot.distance)}
                          </span>
                          {lot.is_24h && <span>7/24</span>}
                        </div>
                      </div>

                      {/* Price */}
                      <div className="text-right flex-shrink-0">
                        <span className="text-[14px] font-bold font-mono text-text-primary dark:text-text-dark-primary tabular-nums">
                          {formatCurrency(lot.hourlyRate)}
                        </span>
                        <span className="text-[10px] text-text-tertiary">/sa</span>
                      </div>
                    </div>
                  </motion.button>
                );
              })}
            </div>
          </div>
        )}
      </motion.div>

      {/* Filter Panel */}
      <FilterPanel isOpen={isFilterOpen} onClose={() => setFilterOpen(false)} />
    </div>
  );
}

// Selected lot detail
function SelectedLotDetail({
  lot,
  onClose,
}: {
  lot: ParkingLot & { distance?: number; pricing_rules?: Array<{ amount: number; type: string }>; hourlyRate?: number };
  onClose: () => void;
}) {
  const level = getOccupancyLevel(lot.available_spots, lot.total_spots);
  const occupancyPercent = Math.round(((lot.total_spots - lot.available_spots) / lot.total_spots) * 100);
  const hourlyRate = lot.pricing_rules?.find((r) => r.type === "hourly")?.amount ?? lot.hourlyRate ?? null;

  const barColors = { available: "bg-emerald-500", limited: "bg-amber-500", full: "bg-red-500" };
  const textColors = { available: "text-emerald-600 dark:text-emerald-400", limited: "text-amber-600 dark:text-amber-400", full: "text-red-600 dark:text-red-400" };
  const labels = { available: "Musait", limited: "Az Yer", full: "Dolu" };

  return (
    <div className="pb-1">
      {/* Header */}
      <div className="flex items-start justify-between gap-3 mb-2">
        <div className="flex-1 min-w-0">
          <h2 className="text-[17px] font-bold text-text-primary dark:text-text-dark-primary truncate leading-tight">{lot.name}</h2>
          <p className="text-[12px] text-text-tertiary flex items-center gap-1 mt-1">
            <MapPin className="w-3 h-3 flex-shrink-0" />
            <span className="truncate">{lot.address}</span>
          </p>
        </div>
        <button onClick={onClose} className="w-7 h-7 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center flex-shrink-0 active:scale-90 transition-transform" aria-label="Kapat">
          <X className="w-3.5 h-3.5 text-text-tertiary" />
        </button>
      </div>

      {/* Quick info row */}
      <div className="flex items-center gap-3 mb-3 text-[12px] text-text-secondary dark:text-text-dark-secondary">
        {lot.rating > 0 && (
          <span className="flex items-center gap-1">
            <Star className="w-3.5 h-3.5 text-amber fill-amber" />
            <span className="font-semibold text-text-primary dark:text-text-dark-primary">{lot.rating.toFixed(1)}</span>
            <span className="text-text-tertiary">({lot.review_count})</span>
          </span>
        )}
        {lot.distance !== undefined && (
          <span className="flex items-center gap-0.5">
            <Navigation className="w-3 h-3" />
            {formatDistance(lot.distance)}
          </span>
        )}
        <span>{PARKING_LOT_TYPES[lot.type]}</span>
        {lot.is_24h && (
          <span className="flex items-center gap-0.5">
            <Clock className="w-3 h-3" />
            7/24
          </span>
        )}
      </div>

      {/* Occupancy */}
      <div className="mb-3">
        <div className="flex items-center justify-between text-[12px] mb-1.5">
          <span className={cn("font-semibold", textColors[level])}>{labels[level]}</span>
          <span className="font-mono font-semibold text-text-primary dark:text-text-dark-primary tabular-nums">
            {lot.available_spots}/{lot.total_spots} <span className="text-text-tertiary font-normal">bos</span>
          </span>
        </div>
        <div className="h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${occupancyPercent}%` }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            className={cn("h-full rounded-full", barColors[level])}
          />
        </div>
      </div>

      {/* Amenities + Price */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-1.5">
          {lot.amenities.slice(0, 4).map((amenity) => {
            const Icon = AMENITY_ICONS[amenity as Amenity];
            return Icon ? (
              <div key={amenity} className="w-7 h-7 rounded-lg bg-slate-50 dark:bg-slate-800 flex items-center justify-center" title={AMENITY_LABELS[amenity as Amenity]}>
                <Icon className="w-3.5 h-3.5 text-text-tertiary" />
              </div>
            ) : null;
          })}
          {lot.amenities.length > 4 && <span className="text-[10px] text-text-tertiary font-medium">+{lot.amenities.length - 4}</span>}
        </div>
        {hourlyRate !== null && (
          <div className="text-right">
            <span className="text-xl font-bold font-mono text-text-primary dark:text-text-dark-primary tabular-nums">{formatCurrency(hourlyRate)}</span>
            <span className="text-[11px] text-text-tertiary">/saat</span>
          </div>
        )}
      </div>

      {/* Action buttons */}
      <div className="flex gap-2.5">
        <motion.button
          whileTap={{ scale: 0.95 }}
          onClick={() => {
            window.open(`https://www.google.com/maps/dir/?api=1&destination=${lot.latitude},${lot.longitude}`, "_blank");
          }}
          className="flex-1 h-[48px] rounded-2xl bg-slate-100 dark:bg-slate-800 text-[14px] font-semibold text-text-primary dark:text-text-dark-primary flex items-center justify-center gap-2 active:bg-slate-200 dark:active:bg-slate-700 transition-colors"
        >
          <Navigation className="w-4 h-4" />
          Yol Tarifi
        </motion.button>
        <Link href={`/reserve/${lot.id}`} className="flex-1">
          <motion.button
            whileTap={{ scale: 0.95 }}
            disabled={level === "full"}
            className="w-full h-[48px] rounded-2xl bg-primary text-white text-[14px] font-semibold flex items-center justify-center gap-2 shadow-lg shadow-primary/25 active:bg-primary-hover transition-colors disabled:opacity-40"
          >
            Rezerve Et
            <ChevronRight className="w-4 h-4" />
          </motion.button>
        </Link>
      </div>
    </div>
  );
}
