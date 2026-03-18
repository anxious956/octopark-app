"use client";

import { type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import {
  LayoutDashboard,
  ParkingSquare,
  BarChart3,
  CalendarClock,
  Settings,
} from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";

const TAB_ITEMS = [
  { href: "/dashboard", label: "Panel", icon: LayoutDashboard },
  { href: "/lots", label: "Alanlar", icon: ParkingSquare },
  { href: "/analytics", label: "Analitik", icon: BarChart3 },
  { href: "/reservations", label: "Rezerve", icon: CalendarClock },
  { href: "/settings", label: "Ayarlar", icon: Settings },
] as const;

export default function OperatorLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname() ?? "/dashboard";

  // Determine active tab by checking if path contains the base route
  const getActiveTab = () => {
    const path = pathname.split("/")[1]; // Get first segment after /
    return TAB_ITEMS.find((item) => item.href.includes(path))?.href || "/dashboard";
  };

  const activeTab = getActiveTab();

  return (
    <div className="min-h-dvh bg-slate-50 dark:bg-slate-950 flex flex-col">
      <main className="flex-1 pb-[calc(5rem+env(safe-area-inset-bottom))]">
        {children}
      </main>

      {/* iOS-style Bottom Tab Bar */}
      <nav
        className={cn(
          "fixed bottom-0 left-0 right-0 z-40",
          "bg-white/95 dark:bg-slate-900/95",
          "backdrop-blur-xl border-t border-slate-200 dark:border-slate-800",
          "safe-area-inset-bottom"
        )}
        role="tablist"
        aria-label="Operator navigation"
      >
        <div className="flex h-20 items-center justify-around max-w-2xl mx-auto">
          {TAB_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.href;

            return (
              <Link
                key={item.href}
                href={item.href}
                role="tab"
                aria-selected={isActive}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  "relative flex flex-col items-center justify-center flex-1 h-full",
                  "gap-1 transition-colors duration-200",
                  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500",
                  isActive
                    ? "text-blue-600 dark:text-blue-500"
                    : "text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-300"
                )}
              >
                <div className="relative">
                  <Icon className={cn("w-6 h-6 transition-all", isActive && "scale-110")} />
                  {isActive && (
                    <motion.div
                      layoutId="operator-tab-indicator"
                      className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full bg-blue-600 dark:bg-blue-500"
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      exit={{ scale: 0 }}
                      transition={{ type: "spring", stiffness: 400, damping: 40 }}
                    />
                  )}
                </div>
                <span
                  className={cn(
                    "text-xs font-medium transition-all",
                    isActive ? "font-semibold text-blue-600 dark:text-blue-500" : ""
                  )}
                >
                  {item.label}
                </span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
