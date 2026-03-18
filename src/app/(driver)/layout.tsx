"use client";

import { type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { Map, Search, CalendarClock, User } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import dynamic from "next/dynamic";

const AiChatWidget = dynamic(
  () => import("@/components/ai/ai-chat-widget").then((mod) => ({ default: mod.AiChatWidget })),
  { ssr: false }
);

const NAV_ITEMS = [
  { href: "/map", label: "Harita", icon: Map },
  { href: "/search", label: "Ara", icon: Search },
  { href: "/history", label: "Gecmis", icon: CalendarClock },
  { href: "/profile", label: "Profil", icon: User },
] as const;

export default function DriverLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname() ?? "/map";

  const hideBottomNav =
    pathname.startsWith("/reserve/") || pathname.startsWith("/active");

  const isMapPage = pathname === "/map";

  return (
    <div className="min-h-dvh bg-bg-light dark:bg-bg-dark flex flex-col">
      {/* Main content */}
      <main
        className={cn(
          "flex-1 relative",
          !hideBottomNav && !isMapPage && "pb-[calc(5rem+env(safe-area-inset-bottom))]"
        )}
      >
        {children}
      </main>

      {/* AI Chat Widget */}
      <AiChatWidget />

      {/* iOS-style Tab Bar */}
      {!hideBottomNav && (
        <nav
          className={cn(
            "fixed bottom-0 left-0 right-0 z-40",
            "bg-white/80 dark:bg-slate-900/80 backdrop-blur-2xl",
            "border-t border-black/5 dark:border-white/5",
            "safe-bottom"
          )}
          role="navigation"
          aria-label="Ana navigasyon"
        >
          <div className="flex items-stretch justify-around h-[50px] max-w-lg mx-auto">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive =
                pathname === item.href ||
                (item.href !== "/map" && pathname.startsWith(item.href));

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "relative flex flex-col items-center justify-center gap-0.5 flex-1 min-w-0 transition-all active:scale-90",
                    isActive
                      ? "text-primary"
                      : "text-slate-400 dark:text-slate-500"
                  )}
                  aria-current={isActive ? "page" : undefined}
                >
                  <div className="relative">
                    <Icon
                      className="w-[22px] h-[22px] transition-all"
                      strokeWidth={isActive ? 2.2 : 1.6}
                    />
                    {isActive && (
                      <motion.div
                        layoutId="tab-dot"
                        className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-primary"
                        transition={{ type: "spring", stiffness: 500, damping: 30 }}
                      />
                    )}
                  </div>
                  <span
                    className={cn(
                      "text-[10px] leading-none transition-all",
                      isActive ? "font-semibold" : "font-medium"
                    )}
                  >
                    {item.label}
                  </span>
                </Link>
              );
            })}
          </div>
        </nav>
      )}
    </div>
  );
}
