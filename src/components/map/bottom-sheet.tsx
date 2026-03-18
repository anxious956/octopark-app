"use client";

import { motion, AnimatePresence, useDragControls, PanInfo } from "framer-motion";
import { useCallback, useRef, useState } from "react";
import {
  X,
  Star,
  Clock,
  MapPin,
  Navigation,
  ChevronRight,
  Zap,
  Home,
  Shield,
  Accessibility,
  Car,
  Droplets,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Button, Badge } from "@/components/ui";
import { cn, formatCurrency, formatDistance, getOccupancyLevel } from "@/lib/utils";
import { PARKING_LOT_TYPES, AMENITY_LABELS } from "@/constants";
import type { ParkingLot, Amenity } from "@/types";

const AMENITY_ICON_MAP: Record<Amenity, typeof Zap> = {
  ev_charging: Zap,
  covered: Home,
  security: Shield,
  disabled_access: Accessibility,
  valet: Car,
  car_wash: Droplets,
};

interface BottomSheetProps {
  lot: (ParkingLot & { distance?: number; pricing_rules?: Array<{ amount: number; type: string }> }) | null;
  isOpen: boolean;
  onClose: () => void;
}

export function BottomSheet({ lot, isOpen, onClose }: BottomSheetProps) {
  const dragControls = useDragControls();
  const constraintsRef = useRef<HTMLDivElement>(null);

  const handleDragEnd = useCallback(
    (_: unknown, info: PanInfo) => {
      if (info.offset.y > 100 || info.velocity.y > 300) {
        onClose();
      }
    },
    [onClose]
  );

  if (!lot) return null;

  const level = getOccupancyLevel(lot.available_spots, lot.total_spots);
  const occupancyPercent = Math.round(
    ((lot.total_spots - lot.available_spots) / lot.total_spots) * 100
  );

  const statusConfig = {
    available: { label: "Musait", variant: "secondary" as const, dotColor: "bg-secondary" },
    limited: { label: "Az Yer", variant: "amber" as const, dotColor: "bg-amber" },
    full: { label: "Dolu", variant: "danger" as const, dotColor: "bg-danger" },
  };

  const status = statusConfig[level];

  // Find cheapest hourly rate
  const hourlyRate =
    lot.pricing_rules?.find((r) => r.type === "hourly")?.amount ?? null;

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-30 bg-black/20"
            onClick={onClose}
          />

          {/* Sheet */}
          <motion.div
            ref={constraintsRef}
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
            drag="y"
            dragControls={dragControls}
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0, bottom: 0.6 }}
            onDragEnd={handleDragEnd}
            className="fixed bottom-0 left-0 right-0 z-40 bg-white dark:bg-surface-dark rounded-t-3xl shadow-2xl max-h-[75vh] overflow-hidden safe-bottom"
          >
            {/* Drag handle */}
            <div
              className="flex justify-center pt-3 pb-2 cursor-grab active:cursor-grabbing"
              onPointerDown={(e) => dragControls.start(e)}
            >
              <div className="w-9 h-1 rounded-full bg-slate-300 dark:bg-slate-600" />
            </div>

            {/* Content */}
            <div className="px-5 pb-5 overflow-y-auto max-h-[calc(75vh-2rem)]">
              {/* Header */}
              <div className="flex items-start justify-between gap-3 mb-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <h2 className="text-lg font-bold text-text-primary dark:text-text-dark-primary truncate">
                      {lot.name}
                    </h2>
                    <Badge variant={status.variant} size="sm" dot>
                      {status.label}
                    </Badge>
                  </div>
                  <p className="text-sm text-text-secondary dark:text-text-dark-secondary flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 flex-shrink-0" />
                    <span className="truncate">{lot.address}</span>
                  </p>
                </div>
                <button
                  onClick={onClose}
                  className="flex-shrink-0 w-8 h-8 rounded-lg flex items-center justify-center hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
                  aria-label="Kapat"
                >
                  <X className="w-4 h-4 text-text-tertiary" />
                </button>
              </div>

              {/* Quick info row */}
              <div className="flex items-center gap-4 mb-4 text-sm">
                {/* Rating */}
                {lot.rating > 0 && (
                  <div className="flex items-center gap-1">
                    <Star className="w-4 h-4 text-amber fill-amber" />
                    <span className="font-semibold text-text-primary dark:text-text-dark-primary">
                      {lot.rating.toFixed(1)}
                    </span>
                    <span className="text-text-tertiary">({lot.review_count})</span>
                  </div>
                )}

                {/* Distance */}
                {lot.distance !== undefined && (
                  <div className="flex items-center gap-1 text-text-secondary dark:text-text-dark-secondary">
                    <Navigation className="w-3.5 h-3.5" />
                    <span>{formatDistance(lot.distance)}</span>
                  </div>
                )}

                {/* Type */}
                <div className="flex items-center gap-1 text-text-secondary dark:text-text-dark-secondary">
                  <span className="capitalize">{PARKING_LOT_TYPES[lot.type]}</span>
                </div>

                {/* Hours */}
                {lot.is_24h && (
                  <div className="flex items-center gap-1 text-text-secondary dark:text-text-dark-secondary">
                    <Clock className="w-3.5 h-3.5" />
                    <span>7/24</span>
                  </div>
                )}
              </div>

              {/* Occupancy bar */}
              <div className="mb-4">
                <div className="flex items-center justify-between text-sm mb-1.5">
                  <span className="text-text-secondary dark:text-text-dark-secondary">
                    Doluluk
                  </span>
                  <span className="font-mono font-semibold text-text-primary dark:text-text-dark-primary tabular-nums">
                    {lot.available_spots}/{lot.total_spots}
                    <span className="text-text-tertiary font-normal ml-1">bos</span>
                  </span>
                </div>
                <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${occupancyPercent}%` }}
                    transition={{ duration: 0.8, ease: "easeOut" }}
                    className={cn(
                      "h-full rounded-full",
                      level === "available" && "bg-secondary",
                      level === "limited" && "bg-amber",
                      level === "full" && "bg-danger"
                    )}
                  />
                </div>
              </div>

              {/* Price */}
              {hourlyRate !== null && (
                <div className="flex items-center justify-between py-3 px-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 mb-4">
                  <span className="text-sm text-text-secondary dark:text-text-dark-secondary">
                    Saatlik ucret
                  </span>
                  <span className="text-xl font-bold font-mono text-text-primary dark:text-text-dark-primary tabular-nums">
                    {formatCurrency(hourlyRate)}
                    <span className="text-sm font-normal text-text-tertiary">/saat</span>
                  </span>
                </div>
              )}

              {/* Amenities */}
              {lot.amenities.length > 0 && (
                <div className="flex flex-wrap gap-2 mb-5">
                  {lot.amenities.map((amenity) => {
                    const Icon = AMENITY_ICON_MAP[amenity as Amenity];
                    return (
                      <div
                        key={amenity}
                        className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-800/50 text-xs font-medium text-text-secondary dark:text-text-dark-secondary"
                      >
                        {Icon && <Icon className="w-3.5 h-3.5" />}
                        <span>{AMENITY_LABELS[amenity as Amenity]}</span>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Images */}
              {lot.images.length > 0 && (
                <div className="flex gap-2 mb-5 overflow-x-auto pb-1 -mx-1 px-1 scrollbar-none">
                  {lot.images.map((img, i) => (
                    <div
                      key={i}
                      className="relative w-32 h-20 rounded-xl overflow-hidden flex-shrink-0"
                    >
                      <Image
                        src={img}
                        alt={`${lot.name} - ${i + 1}`}
                        fill
                        className="object-cover"
                        sizes="128px"
                      />
                    </div>
                  ))}
                </div>
              )}

              {/* Actions */}
              <div className="flex gap-3">
                {/* Navigate */}
                <Button
                  variant="outline"
                  size="lg"
                  className="flex-1"
                  onClick={() => {
                    window.open(
                      `https://www.google.com/maps/dir/?api=1&destination=${lot.latitude},${lot.longitude}`,
                      "_blank"
                    );
                  }}
                  leftIcon={<Navigation className="w-4 h-4" />}
                >
                  Yol Tarifi
                </Button>

                {/* Reserve */}
                <Link href={`/reserve/${lot.id}`} className="flex-1">
                  <Button
                    variant="primary"
                    size="lg"
                    fullWidth
                    rightIcon={<ChevronRight className="w-4 h-4" />}
                    disabled={level === "full"}
                    className="shadow-lg shadow-primary/20"
                  >
                    Rezerve Et
                  </Button>
                </Link>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
