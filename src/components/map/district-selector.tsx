"use client";

import { useRef, useEffect } from "react";
import { motion } from "framer-motion";
import { MapPin } from "lucide-react";
import { useMapStore } from "@/stores/map-store";
import { ISTANBUL_DISTRICTS } from "@/constants";
import { MOCK_PARKING_LOTS } from "@/lib/mock-data";

interface DistrictSelectorProps {
  onSelectDistrict: (districtId: string) => void;
}

export function DistrictSelector({ onSelectDistrict }: DistrictSelectorProps) {
  const selectedDistrict = useMapStore((s) => s.selectedDistrict);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to selected district chip
  useEffect(() => {
    if (!scrollRef.current) return;
    const activeChip = scrollRef.current.querySelector("[data-active='true']");
    if (activeChip) {
      activeChip.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" });
    }
  }, [selectedDistrict]);

  // Count lots per district
  const districtCounts = ISTANBUL_DISTRICTS.map((d) => {
    if (d.id === "all") return { ...d, lotCount: MOCK_PARKING_LOTS.length };
    return {
      ...d,
      lotCount: MOCK_PARKING_LOTS.filter(
        (lot) => lot.district?.toLowerCase() === d.name.toLowerCase() ||
                 lot.district?.toLowerCase() === d.id.toLowerCase()
      ).length,
    };
  });

  return (
    <div
      ref={scrollRef}
      className="flex gap-2 overflow-x-auto scrollbar-hide px-1 py-1"
      style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
    >
      {districtCounts.map((district) => {
        const isActive = selectedDistrict === district.id;

        return (
          <motion.button
            key={district.id}
            data-active={isActive}
            whileTap={{ scale: 0.95 }}
            onClick={() => onSelectDistrict(district.id)}
            className={`
              relative flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all duration-200 shrink-0
              ${isActive
                ? "bg-primary text-white shadow-md shadow-primary/25"
                : "bg-white/90 dark:bg-surface-dark/90 text-text-secondary dark:text-text-dark-secondary border border-border-default dark:border-border-dark hover:bg-white dark:hover:bg-surface-dark hover:shadow-sm"
              }
            `}
          >
            {district.id === "all" ? (
              <MapPin className={`w-3.5 h-3.5 ${isActive ? "text-white" : "text-primary"}`} />
            ) : null}
            <span>{district.name}</span>
            <span
              className={`
                inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded-full text-[10px] font-bold
                ${isActive
                  ? "bg-white/20 text-white"
                  : "bg-slate-100 dark:bg-slate-700 text-text-tertiary dark:text-text-dark-secondary"
                }
              `}
            >
              {district.lotCount}
            </span>
          </motion.button>
        );
      })}
    </div>
  );
}
