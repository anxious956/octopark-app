"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Map,
  Search,
  CalendarClock,
  User,
  MapPin,
  Star,
  ChevronLeft,
  Car,
  CreditCard,
  CheckCircle2,
  Navigation2,
  Clock,
  Shield,
  Bell,
  Settings,
  HelpCircle,
  ChevronRight,
  ArrowRight,
  PlugZap,
  LogOut,
  CircleDot,
  Timer,
  BotMessageSquare,
  Send,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";

/* ═══════════════════════════════════════
   DATA
   ═══════════════════════════════════════ */

const LOTS = [
  { id: 1, name: "Taksim Garage", dist: "200m", rating: 4.8, spots: 12, total: 45, price: 25, type: "Indoor Garage", x: 22, y: 28, status: "green" as const },
  { id: 2, name: "Sisli Park Center", dist: "450m", rating: 4.5, spots: 8, total: 30, price: 20, type: "Open Lot", x: 58, y: 42, status: "green" as const },
  { id: 3, name: "Besiktas Mall Park", dist: "800m", rating: 4.6, spots: 3, total: 60, price: 30, type: "Indoor Garage", x: 32, y: 60, status: "amber" as const },
  { id: 4, name: "Levent Tower Park", dist: "1.2km", rating: 4.2, spots: 0, total: 25, price: 35, type: "Underground", x: 75, y: 22, status: "red" as const },
];

type LotData = (typeof LOTS)[number];
type Tab = "map" | "search" | "history" | "profile";
type View = "tabs" | "booking" | "confirmed" | "active" | "ai-chat";

const PIN_COLORS = {
  green: { bg: "bg-emerald-500", shadow: "shadow-emerald-500/40", ring: "ring-emerald-400/30" },
  amber: { bg: "bg-amber-500", shadow: "shadow-amber-500/40", ring: "ring-amber-400/30" },
  red: { bg: "bg-red-500", shadow: "shadow-red-500/40", ring: "ring-red-400/30" },
};

const HISTORY = [
  { name: "Taksim Garage", date: "Today, 14:30", cost: "$7.50", status: "Completed" },
  { name: "Sisli Park Center", date: "Yesterday, 10:00", cost: "$5.00", status: "Completed" },
  { name: "Besiktas Mall", date: "Mar 12, 16:45", cost: "$12.00", status: "Completed" },
];

const PROFILE_MENU = [
  { label: "My Vehicles", Icon: Car },
  { label: "Payment Methods", Icon: CreditCard },
  { label: "Notifications", Icon: Bell },
  { label: "Help & Support", Icon: HelpCircle },
  { label: "Settings", Icon: Settings },
  { label: "Sign Out", Icon: LogOut },
];

const AI_MESSAGES = [
  { role: "bot" as const, text: "Hi! I'm OctoPark AI. I can help you find the best parking spot. What are you looking for?" },
  { role: "user" as const, text: "Find me cheap parking near Taksim" },
  { role: "bot" as const, text: "I found 3 spots near Taksim! The cheapest is Sisli Park Center at $5/hr, 450m away with 8 spots available. Want me to reserve it?" },
];

/* ═══════════════════════════════════════
   ANIMATIONS
   ═══════════════════════════════════════ */

const slideIn = {
  initial: { x: "100%", opacity: 0.5 },
  animate: { x: 0, opacity: 1 },
  exit: { x: "-20%", opacity: 0 },
  transition: { type: "spring", damping: 28, stiffness: 320, mass: 0.8 },
};

const fadeIn = {
  initial: { opacity: 0 },
  animate: { opacity: 1 },
  exit: { opacity: 0 },
  transition: { duration: 0.15 },
};

/* ═══════════════════════════════════════
   PHONE DEMO COMPONENT
   ═══════════════════════════════════════ */

export function PhoneDemo({ className }: { className?: string }) {
  const [tab, setTab] = useState<Tab>("map");
  const [view, setView] = useState<View>("tabs");
  const [lot, setLot] = useState<LotData>(LOTS[0]);
  const [sheet, setSheet] = useState(false);
  const [step, setStep] = useState(1);
  const [seconds, setSeconds] = useState(7140);

  // Auto-show bottom sheet on map
  useEffect(() => {
    if (tab === "map" && view === "tabs") {
      const t = setTimeout(() => setSheet(true), 700);
      return () => clearTimeout(t);
    }
    setSheet(false);
  }, [tab, view]);

  // Countdown timer
  useEffect(() => {
    if (view !== "active") return;
    const i = setInterval(() => setSeconds((p) => Math.max(0, p - 1)), 1000);
    return () => clearInterval(i);
  }, [view]);

  const selectPin = (l: LotData) => {
    if (l.spots === 0) return;
    setLot(l);
    setSheet(true);
  };

  const startBooking = () => {
    setSheet(false);
    setTimeout(() => {
      setView("booking");
      setStep(1);
    }, 100);
  };

  const nextStep = () => {
    if (step < 3) setStep((s) => s + 1);
    else setView("confirmed");
  };

  const goActive = () => {
    setSeconds(7140);
    setView("active");
  };

  const endSession = () => {
    setView("tabs");
    setTab("history");
  };

  const goBack = () => {
    if (view === "booking" && step > 1) setStep((s) => s - 1);
    else {
      setView("tabs");
      setStep(1);
    }
  };

  const goHome = () => {
    setView("tabs");
    setTab("map");
    setStep(1);
  };

  const fmt = (s: number) => {
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    const sec = s % 60;
    return `${h}:${String(m).padStart(2, "0")}:${String(sec).padStart(2, "0")}`;
  };

  const progress = seconds / 7200;
  const circumference = 2 * Math.PI * 58;

  /* ── Screens ── */

  const renderMap = () => (
    <motion.div key="map" {...fadeIn} className="h-full relative">
      {/* Map background */}
      <div className="absolute inset-0 bg-gradient-to-br from-[#1a2332] to-[#0d1520]">
        {/* Grid lines */}
        <div className="absolute inset-0 opacity-[0.04]">
          {Array.from({ length: 10 }).map((_, i) => (
            <div key={`h-${i}`} className="absolute left-0 right-0 border-t border-slate-300" style={{ top: `${(i + 1) * 9}%` }} />
          ))}
          {Array.from({ length: 7 }).map((_, i) => (
            <div key={`v-${i}`} className="absolute top-0 bottom-0 border-l border-slate-300" style={{ left: `${(i + 1) * 13}%` }} />
          ))}
        </div>

        {/* Road lines */}
        <div className="absolute top-[35%] left-0 right-0 h-[2px] bg-slate-600/20" />
        <div className="absolute top-0 bottom-0 left-[45%] w-[2px] bg-slate-600/20" />
        <div className="absolute top-[65%] left-[20%] right-[30%] h-[2px] bg-slate-600/15 rotate-12" />

        {/* Parking pins */}
        {LOTS.map((l) => {
          const c = PIN_COLORS[l.status];
          const isSelected = sheet && lot.id === l.id;
          return (
            <motion.button
              key={l.id}
              onClick={() => selectPin(l)}
              animate={l.spots > 0 ? { y: [0, -3, 0] } : {}}
              transition={{ duration: 2.5, repeat: Infinity, delay: l.id * 0.3 }}
              className="absolute cursor-pointer"
              style={{ left: `${l.x}%`, top: `${l.y}%`, transform: "translate(-50%, -50%)" }}
            >
              <div
                className={cn(
                  "w-8 h-8 rounded-full border-[2.5px] border-white flex items-center justify-center shadow-lg transition-all duration-200",
                  c.bg,
                  c.shadow,
                  isSelected && "scale-125 ring-4",
                  isSelected && c.ring,
                  l.spots === 0 && "opacity-60"
                )}
              >
                <span className="text-[9px] font-black text-white">P</span>
              </div>
              {isSelected && (
                <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-2 h-2 rotate-45 bg-white/90 rounded-[1px]" />
              )}
            </motion.button>
          );
        })}

        {/* User location */}
        <div className="absolute top-[45%] left-[42%]">
          <div className="w-4 h-4 rounded-full bg-blue-500 border-[2.5px] border-white shadow-lg shadow-blue-500/50 relative">
            <div className="absolute -inset-3 rounded-full bg-blue-500/20 animate-ping" />
          </div>
        </div>
      </div>

      {/* Search bar + AI pill button row */}
      <div data-v="2" className="absolute top-2.5 left-2.5 right-2.5 z-10 flex items-center gap-2">
        <div className="flex-1 flex items-center gap-2.5 h-10 px-3 rounded-2xl bg-[#111116]/90 backdrop-blur-xl border border-white/[0.08] shadow-xl">
          <Search className="w-4 h-4 text-white/40" />
          <span className="text-[11px] text-white/40 font-medium">Find a spot...</span>
        </div>
        <motion.button
          whileTap={{ scale: 0.92 }}
          onClick={() => { setSheet(false); setTimeout(() => setView("ai-chat"), 80); }}
          className="h-10 px-3.5 rounded-2xl bg-gradient-to-r from-violet-500 to-blue-600 shadow-lg shadow-violet-500/30 cursor-pointer border border-white/20 flex items-center gap-1.5 shrink-0"
        >
          <BotMessageSquare className="w-4 h-4 text-white" />
          <span className="text-[10px] font-bold text-white whitespace-nowrap">Ask AI</span>
        </motion.button>
      </div>

      {/* Bottom sheet */}
      <AnimatePresence>
        {sheet && (
          <motion.div
            key="sheet"
            initial={{ y: 120, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 120, opacity: 0 }}
            transition={{ type: "spring", damping: 28, stiffness: 350 }}
            className="absolute bottom-2 left-2.5 right-2.5 z-20"
          >
            <div className="bg-[#16161d]/95 backdrop-blur-xl rounded-2xl p-3.5 border border-white/[0.08] shadow-2xl">
              <div className="flex items-start justify-between mb-2.5">
                <div className="flex-1 min-w-0">
                  <p className="text-[12px] font-bold text-white truncate">{lot.name}</p>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="text-[10px] text-white/50">{lot.type}</span>
                    <span className="text-[10px] text-white/30">|</span>
                    <span className="text-[10px] text-white/50">{lot.dist}</span>
                  </div>
                </div>
                <div className="flex items-center gap-1 bg-amber-500/10 px-2 py-1 rounded-lg shrink-0">
                  <Star className="w-3 h-3 text-amber-400 fill-amber-400" />
                  <span className="text-[10px] font-bold text-amber-400">{lot.rating}</span>
                </div>
              </div>

              <div className="flex items-center gap-1.5 mb-3">
                <div className="flex items-center gap-1 px-1.5 py-0.5 rounded bg-blue-500/10">
                  <Shield className="w-2.5 h-2.5 text-blue-400" />
                  <span className="text-[8px] text-blue-400 font-medium">Security</span>
                </div>
                <div className="flex items-center gap-1 px-1.5 py-0.5 rounded bg-emerald-500/10">
                  <PlugZap className="w-2.5 h-2.5 text-emerald-400" />
                  <span className="text-[8px] text-emerald-400 font-medium">EV Charge</span>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span
                    className={cn(
                      "px-2 py-0.5 rounded-md text-[9px] font-bold",
                      lot.spots > 5
                        ? "text-emerald-400 bg-emerald-500/10"
                        : "text-amber-400 bg-amber-500/10"
                    )}
                  >
                    {lot.spots} Open
                  </span>
                  <span className="text-[12px] font-bold text-white font-mono tabular-nums">
                    ${lot.price}<span className="text-[9px] text-white/40 font-normal">/hr</span>
                  </span>
                </div>
                <motion.button
                  whileTap={{ scale: 0.95 }}
                  onClick={startBooking}
                  className="h-8 px-5 rounded-xl bg-blue-500 hover:bg-blue-600 transition-colors cursor-pointer"
                >
                  <span className="text-[10px] font-bold text-white">Reserve</span>
                </motion.button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );

  const renderAiChat = () => (
    <motion.div key="ai-chat" {...slideIn} className="h-full flex flex-col">
      {/* Header */}
      <div className="flex items-center gap-3 px-3 py-2.5 border-b border-white/[0.06] shrink-0">
        <motion.button whileTap={{ scale: 0.9 }} onClick={goHome} className="w-8 h-8 rounded-xl bg-white/[0.06] flex items-center justify-center cursor-pointer">
          <X className="w-4 h-4 text-white/70" />
        </motion.button>
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-full bg-gradient-to-br from-violet-500 to-blue-600 flex items-center justify-center">
            <BotMessageSquare className="w-3.5 h-3.5 text-white" />
          </div>
          <div>
            <p className="text-[12px] font-bold text-white">OctoPark AI</p>
            <p className="text-[8px] text-emerald-400">Online</p>
          </div>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 p-3 overflow-y-auto scrollbar-none space-y-3">
        {AI_MESSAGES.map((msg, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.3 }}
            className={cn("flex", msg.role === "user" ? "justify-end" : "justify-start")}
          >
            <div
              className={cn(
                "max-w-[85%] px-3 py-2 rounded-2xl text-[10px] leading-relaxed",
                msg.role === "user"
                  ? "bg-blue-500 text-white rounded-br-md"
                  : "bg-white/[0.06] text-white/80 rounded-bl-md border border-white/[0.06]"
              )}
            >
              {msg.text}
            </div>
          </motion.div>
        ))}

        {/* AI suggestion card */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.0 }}
          className="bg-white/[0.03] border border-violet-500/20 rounded-xl p-2.5"
        >
          <div className="flex items-center gap-2 mb-2">
            <div className="w-6 h-6 rounded-lg bg-violet-500/10 flex items-center justify-center">
              <MapPin className="w-3 h-3 text-violet-400" />
            </div>
            <div>
              <p className="text-[10px] font-semibold text-white">Sisli Park Center</p>
              <p className="text-[8px] text-white/40">450m away | 8 spots</p>
            </div>
            <span className="ml-auto text-[10px] font-bold text-emerald-400 font-mono">$5/hr</span>
          </div>
          <motion.button
            whileTap={{ scale: 0.97 }}
            onClick={() => {
              setLot(LOTS[1]);
              setView("tabs");
              setTab("map");
              setSheet(true);
            }}
            className="w-full h-8 rounded-lg bg-violet-500/20 text-violet-300 text-[9px] font-semibold flex items-center justify-center gap-1.5 hover:bg-violet-500/30 transition-colors cursor-pointer"
          >
            <MapPin className="w-3 h-3" /> View on Map
          </motion.button>
        </motion.div>
      </div>

      {/* Input */}
      <div className="p-3 border-t border-white/[0.06] shrink-0">
        <div className="flex items-center gap-2 h-10 px-3 rounded-xl bg-white/[0.04] border border-white/[0.06]">
          <span className="text-[10px] text-white/30 flex-1">Ask OctoPark AI...</span>
          <div className="w-7 h-7 rounded-lg bg-blue-500 flex items-center justify-center">
            <Send className="w-3.5 h-3.5 text-white" />
          </div>
        </div>
      </div>
    </motion.div>
  );

  const renderSearch = () => (
    <motion.div key="search" {...fadeIn} className="h-full p-3 pt-2 overflow-y-auto scrollbar-none">
      <div className="flex items-center gap-2.5 h-10 px-3 rounded-2xl bg-white/[0.04] border border-white/[0.06] mb-3">
        <Search className="w-4 h-4 text-white/30" />
        <span className="text-[11px] text-white/30 font-medium">Location or parking name...</span>
      </div>

      <div className="flex items-center gap-1.5 mb-3 overflow-x-auto scrollbar-none">
        {["All", "Nearby", "Cheap", "EV Charge", "Indoor"].map((f, i) => (
          <button
            key={f}
            className={cn(
              "px-3 py-1.5 rounded-lg text-[9px] font-semibold whitespace-nowrap transition-colors shrink-0",
              i === 0
                ? "bg-blue-500 text-white"
                : "bg-white/[0.04] text-white/50 hover:bg-white/[0.08]"
            )}
          >
            {f}
          </button>
        ))}
      </div>

      <p className="text-[10px] font-semibold text-white/30 uppercase tracking-wider mb-2 px-0.5">
        Nearby Parking
      </p>

      {LOTS.filter((l) => l.spots > 0).map((l) => (
        <motion.button
          key={l.id}
          whileTap={{ scale: 0.98 }}
          onClick={() => {
            setLot(l);
            setTab("map");
            setSheet(true);
          }}
          className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-white/[0.03] transition-colors mb-1 w-full text-left cursor-pointer"
        >
          <div className="w-10 h-10 rounded-xl bg-blue-500/10 flex items-center justify-center shrink-0">
            <MapPin className="w-4.5 h-4.5 text-blue-400" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-[11px] font-semibold text-white truncate">{l.name}</p>
            <div className="flex items-center gap-2 mt-0.5">
              <span className="text-[9px] text-white/40">{l.dist}</span>
              <span className="text-[9px] text-white/40">{l.type}</span>
            </div>
          </div>
          <div className="text-right shrink-0">
            <span
              className={cn(
                "text-[9px] font-bold px-1.5 py-0.5 rounded",
                l.spots > 5
                  ? "text-emerald-400 bg-emerald-500/10"
                  : "text-amber-400 bg-amber-500/10"
              )}
            >
              {l.spots} Open
            </span>
            <p className="text-[10px] font-bold text-white/70 font-mono mt-1">${l.price}/hr</p>
          </div>
        </motion.button>
      ))}
    </motion.div>
  );

  const renderHistory = () => (
    <motion.div key="history" {...fadeIn} className="h-full p-3 pt-2 overflow-y-auto scrollbar-none">
      <p className="text-[13px] font-bold text-white mb-3">Parking History</p>
      {HISTORY.map((h) => (
        <div
          key={h.date}
          className="p-3 rounded-xl bg-white/[0.03] border border-white/[0.06] mb-2"
        >
          <div className="flex items-center justify-between mb-1.5">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-blue-500/10 flex items-center justify-center">
                <MapPin className="w-3.5 h-3.5 text-blue-400" />
              </div>
              <p className="text-[11px] font-semibold text-white">{h.name}</p>
            </div>
            <span className="text-[11px] font-bold text-emerald-400 font-mono">{h.cost}</span>
          </div>
          <div className="flex items-center justify-between pl-9">
            <span className="text-[9px] text-white/40">{h.date}</span>
            <span className="text-[8px] px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 font-semibold">
              {h.status}
            </span>
          </div>
        </div>
      ))}
    </motion.div>
  );

  const renderProfile = () => (
    <motion.div key="profile" {...fadeIn} className="h-full p-3 pt-2 overflow-y-auto scrollbar-none">
      <div className="flex items-center gap-3 p-3 rounded-2xl bg-white/[0.03] border border-white/[0.06] mb-4">
        <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center shadow-lg shadow-blue-500/20">
          <span className="text-sm font-bold text-white">JD</span>
        </div>
        <div>
          <p className="text-[13px] font-bold text-white">John Doe</p>
          <p className="text-[10px] text-white/40">john@email.com</p>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2 mb-4">
        {[
          { val: "24", label: "Parkings" },
          { val: "$186", label: "Spent" },
          { val: "4.9", label: "Rating" },
        ].map((s) => (
          <div key={s.label} className="text-center py-2.5 rounded-xl bg-white/[0.03] border border-white/[0.06]">
            <p className="text-[14px] font-bold text-white font-mono">{s.val}</p>
            <p className="text-[8px] text-white/40 mt-0.5">{s.label}</p>
          </div>
        ))}
      </div>

      {PROFILE_MENU.map(({ label, Icon }) => (
        <button
          key={label}
          className="flex items-center justify-between w-full py-3 px-1 border-b border-white/[0.04] group cursor-pointer"
        >
          <div className="flex items-center gap-3">
            <Icon className="w-4 h-4 text-white/30 group-hover:text-white/50 transition-colors" />
            <span className="text-[11px] text-white/60 group-hover:text-white/80 transition-colors font-medium">
              {label}
            </span>
          </div>
          <ChevronRight className="w-3.5 h-3.5 text-white/20" />
        </button>
      ))}
    </motion.div>
  );

  const renderBooking = () => (
    <motion.div key={`booking-${step}`} {...slideIn} className="h-full flex flex-col">
      <div className="flex items-center gap-3 px-3 py-2.5 border-b border-white/[0.06] shrink-0">
        <motion.button whileTap={{ scale: 0.9 }} onClick={goBack} className="w-8 h-8 rounded-xl bg-white/[0.06] flex items-center justify-center cursor-pointer">
          <ChevronLeft className="w-4 h-4 text-white/70" />
        </motion.button>
        <p className="text-[13px] font-bold text-white">Reservation</p>
        <div className="ml-auto flex items-center gap-1">
          {[1, 2, 3].map((s) => (
            <div key={s} className={cn("w-6 h-1 rounded-full transition-colors", s <= step ? "bg-blue-500" : "bg-white/10")} />
          ))}
        </div>
      </div>

      <div className="flex-1 p-3 overflow-y-auto scrollbar-none">
        {step === 1 && (
          <div>
            <div className="flex items-center gap-2.5 p-2.5 rounded-xl bg-white/[0.03] border border-white/[0.06] mb-4">
              <div className="w-9 h-9 rounded-lg bg-blue-500/10 flex items-center justify-center">
                <MapPin className="w-4 h-4 text-blue-400" />
              </div>
              <div>
                <p className="text-[11px] font-semibold text-white">{lot.name}</p>
                <p className="text-[9px] text-white/40">{lot.dist} | {lot.type}</p>
              </div>
            </div>

            <p className="text-[10px] font-semibold text-white/40 uppercase tracking-wider mb-2">Date</p>
            <div className="flex items-center gap-1.5 mb-4">
              {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d, i) => (
                <button
                  key={d}
                  className={cn(
                    "flex-1 py-2 rounded-lg text-center transition-colors",
                    i === 0 ? "bg-blue-500 text-white" : "bg-white/[0.03] text-white/40 hover:bg-white/[0.06]"
                  )}
                >
                  <p className="text-[8px] font-medium">{d}</p>
                  <p className="text-[11px] font-bold mt-0.5">{17 + i}</p>
                </button>
              ))}
            </div>

            <p className="text-[10px] font-semibold text-white/40 uppercase tracking-wider mb-2">Time</p>
            <div className="grid grid-cols-2 gap-2 mb-4">
              <div className="p-2.5 rounded-xl bg-white/[0.03] border border-white/[0.06]">
                <p className="text-[8px] text-white/30 mb-1">Start</p>
                <div className="flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-blue-400" />
                  <span className="text-[13px] font-bold text-white font-mono">14:00</span>
                </div>
              </div>
              <div className="p-2.5 rounded-xl bg-white/[0.03] border border-white/[0.06]">
                <p className="text-[8px] text-white/30 mb-1">End</p>
                <div className="flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-emerald-400" />
                  <span className="text-[13px] font-bold text-white font-mono">16:00</span>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between p-2.5 rounded-xl bg-blue-500/5 border border-blue-500/10">
              <span className="text-[10px] text-blue-400 font-medium">Duration</span>
              <span className="text-[12px] font-bold text-blue-400 font-mono">2 hours</span>
            </div>
          </div>
        )}

        {step === 2 && (
          <div>
            <p className="text-[10px] font-semibold text-white/40 uppercase tracking-wider mb-3">Your Vehicle</p>
            <div className="p-3 rounded-xl bg-white/[0.03] border-2 border-blue-500/40 mb-3 relative">
              <div className="absolute top-3 right-3 w-5 h-5 rounded-full bg-blue-500 flex items-center justify-center">
                <CheckCircle2 className="w-3.5 h-3.5 text-white" />
              </div>
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-xl bg-blue-500/10 flex items-center justify-center">
                  <Car className="w-5 h-5 text-blue-400" />
                </div>
                <div>
                  <p className="text-[13px] font-bold text-white font-mono tracking-wider">34 ABC 1234</p>
                  <p className="text-[10px] text-white/40 mt-0.5">BMW 3 Series | White</p>
                </div>
              </div>
            </div>

            <button className="w-full p-3 rounded-xl border border-dashed border-white/[0.08] flex items-center justify-center gap-2 hover:bg-white/[0.02] transition-colors cursor-pointer">
              <div className="w-6 h-6 rounded-full bg-white/[0.06] flex items-center justify-center">
                <span className="text-white/40 text-[14px] leading-none">+</span>
              </div>
              <span className="text-[10px] text-white/40 font-medium">Add New Vehicle</span>
            </button>
          </div>
        )}

        {step === 3 && (
          <div>
            <p className="text-[10px] font-semibold text-white/40 uppercase tracking-wider mb-3">Booking Summary</p>
            <div className="p-3 rounded-xl bg-white/[0.03] border border-white/[0.06] mb-3 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-[10px] text-white/40">Parking</span>
                <span className="text-[10px] text-white font-semibold">{lot.name}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[10px] text-white/40">Date</span>
                <span className="text-[10px] text-white font-semibold">Mar 17, 2026</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[10px] text-white/40">Time</span>
                <span className="text-[10px] text-white font-mono font-semibold">14:00 - 16:00</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[10px] text-white/40">Vehicle</span>
                <span className="text-[10px] text-white font-mono font-semibold">34 ABC 1234</span>
              </div>
            </div>

            <p className="text-[10px] font-semibold text-white/40 uppercase tracking-wider mb-2">Price Details</p>
            <div className="p-3 rounded-xl bg-white/[0.03] border border-white/[0.06] mb-3 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[10px] text-white/50">2 hrs x ${lot.price}</span>
                <span className="text-[10px] text-white font-mono">${lot.price * 2}.00</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[10px] text-white/50">Service fee</span>
                <span className="text-[10px] text-white font-mono">$2.50</span>
              </div>
              <div className="border-t border-white/[0.06] pt-2 flex items-center justify-between">
                <span className="text-[11px] text-white font-semibold">Total</span>
                <span className="text-[14px] text-blue-400 font-bold font-mono">${lot.price * 2 + 2.5}0</span>
              </div>
            </div>

            <p className="text-[10px] font-semibold text-white/40 uppercase tracking-wider mb-2">Payment Method</p>
            <div className="flex items-center gap-3 p-2.5 rounded-xl bg-white/[0.03] border border-white/[0.06]">
              <div className="w-9 h-6 rounded bg-gradient-to-r from-blue-600 to-blue-800 flex items-center justify-center">
                <CreditCard className="w-3.5 h-3.5 text-white" />
              </div>
              <div>
                <p className="text-[10px] text-white font-medium">Visa ****4242</p>
                <p className="text-[8px] text-white/30">Expires: 12/28</p>
              </div>
              <CheckCircle2 className="w-4 h-4 text-blue-400 ml-auto" />
            </div>
          </div>
        )}
      </div>

      <div className="p-3 border-t border-white/[0.06] shrink-0">
        <motion.button
          whileTap={{ scale: 0.97 }}
          onClick={nextStep}
          className="w-full h-11 rounded-xl bg-blue-500 hover:bg-blue-600 text-white text-[12px] font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer"
        >
          {step < 3 ? (
            <>Continue <ArrowRight className="w-4 h-4" /></>
          ) : (
            <>Confirm & Pay <CreditCard className="w-4 h-4" /></>
          )}
        </motion.button>
      </div>
    </motion.div>
  );

  const renderConfirmed = () => (
    <motion.div key="confirmed" {...slideIn} className="h-full flex flex-col items-center justify-center p-6 text-center">
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ type: "spring", damping: 15, stiffness: 200, delay: 0.1 }}
        className="w-16 h-16 rounded-full bg-emerald-500/10 flex items-center justify-center mb-4"
      >
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", damping: 12, stiffness: 200, delay: 0.3 }}
        >
          <CheckCircle2 className="w-9 h-9 text-emerald-400" />
        </motion.div>
      </motion.div>

      <motion.p initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="text-[15px] font-bold text-white mb-1">
        Reservation Confirmed
      </motion.p>
      <motion.p initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }} className="text-[10px] text-white/40 mb-6 max-w-[200px]">
        Your reservation at {lot.name} has been successfully created.
      </motion.p>

      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }} className="w-full space-y-2.5">
        <div className="p-3 rounded-xl bg-white/[0.03] border border-white/[0.06] text-left space-y-2">
          <div className="flex justify-between">
            <span className="text-[9px] text-white/40">Parking</span>
            <span className="text-[9px] text-white font-semibold">{lot.name}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-[9px] text-white/40">Time</span>
            <span className="text-[9px] text-white font-mono">14:00 - 16:00</span>
          </div>
          <div className="flex justify-between">
            <span className="text-[9px] text-white/40">Total</span>
            <span className="text-[9px] text-blue-400 font-bold font-mono">${lot.price * 2 + 2.5}0</span>
          </div>
        </div>

        <motion.button
          whileTap={{ scale: 0.97 }}
          onClick={goActive}
          className="w-full h-11 rounded-xl bg-blue-500 hover:bg-blue-600 text-white text-[11px] font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer"
        >
          View Active Session <ArrowRight className="w-4 h-4" />
        </motion.button>
        <motion.button
          whileTap={{ scale: 0.97 }}
          onClick={goHome}
          className="w-full h-9 rounded-xl bg-white/[0.04] text-white/50 text-[10px] font-medium flex items-center justify-center transition-colors hover:bg-white/[0.08] cursor-pointer"
        >
          Back to Map
        </motion.button>
      </motion.div>
    </motion.div>
  );

  const renderActive = () => (
    <motion.div key="active" {...slideIn} className="h-full flex flex-col">
      <div className="flex items-center justify-between px-3 py-2.5 border-b border-white/[0.06] shrink-0">
        <div className="flex items-center gap-2">
          <CircleDot className="w-3.5 h-3.5 text-emerald-400 animate-pulse" />
          <span className="text-[10px] font-semibold text-emerald-400">Active Parking</span>
        </div>
        <span className="text-[9px] text-white/30 font-mono">Mar 17, 2026</span>
      </div>

      <div className="flex-1 flex flex-col items-center justify-center p-4">
        <div className="relative w-[140px] h-[140px] mb-5">
          <svg className="w-full h-full -rotate-90" viewBox="0 0 128 128">
            <circle cx="64" cy="64" r="58" fill="none" stroke="rgba(255,255,255,0.04)" strokeWidth="6" />
            <circle
              cx="64"
              cy="64"
              r="58"
              fill="none"
              stroke="#3b82f6"
              strokeWidth="6"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={circumference * (1 - progress)}
              className="transition-all duration-1000"
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <Timer className="w-4 h-4 text-white/30 mb-1" />
            <p className="text-[22px] font-bold text-white font-mono tabular-nums tracking-tight">{fmt(seconds)}</p>
            <p className="text-[8px] text-white/30 mt-0.5">remaining</p>
          </div>
        </div>

        <div className="text-center mb-5">
          <p className="text-[13px] font-bold text-white">{lot.name}</p>
          <p className="text-[10px] text-white/40 mt-0.5">{lot.type} | {lot.dist}</p>
        </div>

        <button className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-white/[0.04] hover:bg-white/[0.08] transition-colors mb-6 cursor-pointer">
          <Navigation2 className="w-3.5 h-3.5 text-blue-400" />
          <span className="text-[10px] text-blue-400 font-medium">Get Directions</span>
        </button>

        <div className="w-full space-y-2">
          <motion.button
            whileTap={{ scale: 0.97 }}
            className="w-full h-10 rounded-xl border border-blue-500/30 text-blue-400 text-[11px] font-semibold flex items-center justify-center gap-2 hover:bg-blue-500/5 transition-colors cursor-pointer"
          >
            <Clock className="w-4 h-4" /> Extend Time
          </motion.button>
          <motion.button
            whileTap={{ scale: 0.97 }}
            onClick={endSession}
            className="w-full h-10 rounded-xl bg-red-500/10 text-red-400 text-[11px] font-semibold flex items-center justify-center gap-2 hover:bg-red-500/15 transition-colors cursor-pointer"
          >
            End Parking
          </motion.button>
        </div>
      </div>
    </motion.div>
  );

  /* ── Screen Router ── */
  const renderScreen = () => {
    if (view === "booking") return renderBooking();
    if (view === "confirmed") return renderConfirmed();
    if (view === "active") return renderActive();
    if (view === "ai-chat") return renderAiChat();

    switch (tab) {
      case "map":
        return renderMap();
      case "search":
        return renderSearch();
      case "history":
        return renderHistory();
      case "profile":
        return renderProfile();
    }
  };

  /* ── Main Render ── */
  return (
    <div className={cn("relative mx-auto select-none", className)} style={{ width: 280, height: 580 }}>
      {/* Ambient glow */}
      <div className="absolute -inset-16 bg-gradient-to-b from-blue-500/15 via-transparent to-emerald-500/10 rounded-full blur-3xl -z-10 pointer-events-none" />

      {/* Phone frame */}
      <div className="w-full h-full rounded-[46px] bg-gradient-to-b from-[#303035] via-[#222225] to-[#1a1a1d] p-[3px] shadow-[0_30px_80px_-15px_rgba(0,0,0,0.6)]">
        <div className="w-full h-full rounded-[43px] bg-black overflow-hidden flex flex-col border border-white/[0.04]">
          {/* Dynamic Island bar */}
          <div className="relative h-[50px] bg-black flex items-end justify-center pb-1.5 shrink-0">
            <div className="w-[100px] h-[26px] bg-black rounded-full absolute top-[8px] z-20 shadow-[0_0_0_3px_rgba(0,0,0,1)]" />
            <div className="absolute left-5 bottom-2 text-[10px] text-white/80 font-semibold tabular-nums">9:41</div>
            <div className="absolute right-5 bottom-2 flex items-center gap-1.5">
              <div className="flex items-end gap-[1.5px]">
                <div className="w-[2.5px] h-[4px] bg-white/60 rounded-[0.5px]" />
                <div className="w-[2.5px] h-[6px] bg-white/60 rounded-[0.5px]" />
                <div className="w-[2.5px] h-[8px] bg-white/60 rounded-[0.5px]" />
                <div className="w-[2.5px] h-[10px] bg-white/60 rounded-[0.5px]" />
              </div>
              <div className="w-[18px] h-[9px] border border-white/60 rounded-[2.5px] relative">
                <div className="absolute right-[-3px] top-[2px] w-[1.5px] h-[4px] bg-white/60 rounded-r-full" />
                <div className="absolute inset-[1.5px] right-[3px] bg-emerald-400 rounded-[1px]" />
              </div>
            </div>
          </div>

          {/* Screen content */}
          <div className="flex-1 bg-[#0a0a0f] overflow-hidden relative">
            <AnimatePresence mode="wait">{renderScreen()}</AnimatePresence>
          </div>

          {/* Tab bar */}
          {view === "tabs" && (
            <div className="bg-[#0a0a0f]/95 backdrop-blur-xl border-t border-white/[0.06] px-2 pb-5 pt-2 shrink-0">
              <div className="flex items-center justify-around">
                {([
                  { id: "map" as const, label: "Map", Icon: Map },
                  { id: "search" as const, label: "Search", Icon: Search },
                  { id: "history" as const, label: "History", Icon: CalendarClock },
                  { id: "profile" as const, label: "Profile", Icon: User },
                ] as const).map(({ id, label, Icon }) => (
                  <motion.button
                    key={id}
                    whileTap={{ scale: 0.9 }}
                    onClick={() => setTab(id)}
                    className={cn(
                      "flex flex-col items-center gap-0.5 py-1 px-3 rounded-xl transition-all cursor-pointer",
                      tab === id ? "text-blue-500" : "text-white/30 hover:text-white/50"
                    )}
                  >
                    <Icon className="w-[18px] h-[18px]" strokeWidth={tab === id ? 2.3 : 1.5} />
                    <span className={cn("text-[9px]", tab === id ? "font-bold" : "font-medium")}>{label}</span>
                    {tab === id && (
                      <motion.div layoutId="tab-dot" className="w-1 h-1 rounded-full bg-blue-500 mt-0.5" />
                    )}
                  </motion.button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
