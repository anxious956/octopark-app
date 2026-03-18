"use client";

import { useState, useEffect, useRef } from "react";
import { motion, useInView } from "framer-motion";
import {
  MapPin,
  Clock,
  Shield,
  ArrowRight,
  Zap,
  BarChart3,
  CreditCard,
  Star,
  Navigation,
  Map,
  CheckCircle2,
  Play,
  Menu,
  X,
  Users,
  Building2,
  BotMessageSquare,
  Layers,
} from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { PhoneDemo } from "@/components/landing/phone-demo";

/* ═══════════════════════════════════════
   DATA
   ═══════════════════════════════════════ */

const FEATURES = [
  {
    icon: Map,
    title: "Live Map",
    desc: "See available parking spots in real-time. Color-coded pins show occupancy status at a glance.",
    color: "text-blue-400",
    bg: "from-blue-500/10 to-blue-500/5",
    span: "sm:col-span-2",
  },
  {
    icon: Clock,
    title: "Instant Booking",
    desc: "Reserve your spot in seconds. Quick entry with QR code scanning.",
    color: "text-emerald-400",
    bg: "from-emerald-500/10 to-emerald-500/5",
    span: "",
  },
  {
    icon: CreditCard,
    title: "Secure Payments",
    desc: "PCI DSS compliant card payments via Stripe and iyzico.",
    color: "text-violet-400",
    bg: "from-violet-500/10 to-violet-500/5",
    span: "",
  },
  {
    icon: BotMessageSquare,
    title: "AI Assistant",
    desc: "Ask our AI to find the best parking for you. Smart recommendations based on price, distance, and availability.",
    color: "text-violet-400",
    bg: "from-violet-500/10 to-violet-500/5",
    span: "sm:col-span-2",
  },
  {
    icon: BarChart3,
    title: "Operator Dashboard",
    desc: "Revenue analytics, occupancy management, and dynamic pricing tools.",
    color: "text-amber-400",
    bg: "from-amber-500/10 to-amber-500/5",
    span: "",
  },
  {
    icon: Shield,
    title: "Data Security",
    desc: "End-to-end encryption and GDPR compliant data protection.",
    color: "text-rose-400",
    bg: "from-rose-500/10 to-rose-500/5",
    span: "",
  },
];

const STEPS = [
  {
    num: "01",
    title: "Find on Map",
    desc: "See the nearest available parking spots on a real-time live map.",
    Icon: MapPin,
  },
  {
    num: "02",
    title: "Reserve",
    desc: "Pick your date, time, and vehicle. Complete payment securely.",
    Icon: CheckCircle2,
  },
  {
    num: "03",
    title: "Park",
    desc: "Navigate to your spot and enter instantly with QR code.",
    Icon: Navigation,
  },
];

const REVIEWS = [
  {
    name: "Sarah M.",
    role: "Driver",
    text: "No more circling blocks for parking. I reserve in seconds and the AI suggestions are spot-on.",
    rating: 5,
    avatar: "S",
  },
  {
    name: "James K.",
    role: "Operator",
    text: "The operator dashboard is incredibly detailed. Revenue tracking, occupancy analytics, pricing — all in one screen.",
    rating: 5,
    avatar: "J",
  },
  {
    name: "Emily R.",
    role: "Driver",
    text: "The AI assistant found me parking 2 blocks away at half the price. Absolutely game-changing app.",
    rating: 5,
    avatar: "E",
  },
];

const AUDIENCES = [
  {
    title: "For Drivers",
    desc: "Finding parking now takes seconds, not minutes.",
    Icon: Users,
    color: "from-blue-500 to-blue-600",
    items: [
      "See open spots on a live map",
      "Reserve with a single tap",
      "Secure card payments",
      "Real-time notifications",
      "AI-powered parking suggestions",
    ],
  },
  {
    title: "For Operators",
    desc: "Manage your parking lots digitally.",
    Icon: Building2,
    color: "from-emerald-500 to-emerald-600",
    items: [
      "Real-time occupancy tracking",
      "Dynamic pricing rules",
      "Revenue analytics & reports",
      "Reservation management",
      "Multi-location support",
    ],
  },
];

const STATS = [
  { value: 500, suffix: "+", label: "Active Parking Lots" },
  { value: 50, suffix: "K+", label: "Registered Drivers" },
  { value: 2, suffix: "M+", label: "Completed Parkings" },
  { value: 4.8, suffix: "", label: "User Rating", decimals: 1 },
];

/* ═══════════════════════════════════════
   ANIMATED COUNTER
   ═══════════════════════════════════════ */

function AnimatedCounter({
  value,
  suffix = "",
  decimals = 0,
}: {
  value: number;
  suffix?: string;
  decimals?: number;
}) {
  const [count, setCount] = useState(0);
  const ref = useRef<HTMLSpanElement>(null);
  const isInView = useInView(ref, { once: true, margin: "-50px" });

  useEffect(() => {
    if (!isInView) return;
    const duration = 1800;
    const startTime = Date.now();
    const step = () => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setCount(eased * value);
      if (progress < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, [isInView, value]);

  return (
    <span ref={ref} className="tabular-nums">
      {decimals > 0 ? count.toFixed(decimals) : Math.floor(count)}
      {suffix}
    </span>
  );
}

/* ═══════════════════════════════════════
   FLOATING PARTICLES
   ═══════════════════════════════════════ */

function FloatingParticles() {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {Array.from({ length: 5 }).map((_, i) => (
        <motion.div
          key={i}
          className="absolute w-1 h-1 rounded-full bg-blue-500/20"
          animate={{
            y: [0, -200, 0],
            x: [0, Math.sin(i) * 50, 0],
            opacity: [0, 0.6, 0],
          }}
          transition={{
            duration: 8 + i * 2,
            repeat: Infinity,
            delay: i * 1.5,
            ease: "easeInOut",
          }}
          style={{
            left: `${15 + i * 18}%`,
            bottom: "0%",
          }}
        />
      ))}
    </div>
  );
}

/* ═══════════════════════════════════════
   MAIN LANDING PAGE
   ═══════════════════════════════════════ */

export default function LandingPage() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="min-h-screen bg-white dark:bg-[#050508]">
      {/* ═══ NAVBAR ═══ */}
      <nav className="sticky top-0 z-50 bg-white/70 dark:bg-[#050508]/70 backdrop-blur-2xl border-b border-slate-200/50 dark:border-white/[0.04]">
        <div className="max-w-7xl mx-auto px-5 lg:px-8 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5 group">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center shadow-md shadow-blue-500/20 group-hover:shadow-lg group-hover:shadow-blue-500/30 transition-shadow">
              <Zap className="w-[18px] h-[18px] text-white fill-white" />
            </div>
            <span className="text-lg font-bold text-slate-900 dark:text-white tracking-tight">
              Octo<span className="text-blue-500">Park</span>
            </span>
          </Link>

          <div className="hidden md:flex items-center gap-8">
            {[
              { href: "#features", label: "Features" },
              { href: "#how", label: "How It Works" },
              { href: "#demo-section", label: "Demo" },
              { href: "#reviews", label: "Reviews" },
            ].map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="text-sm font-medium text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors"
              >
                {link.label}
              </a>
            ))}
          </div>

          <div className="hidden md:flex items-center gap-3">
            <Link
              href="/login"
              className="text-sm font-semibold text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white px-4 py-2 transition-colors"
            >
              Sign In
            </Link>
            <Link
              href="/register"
              className="h-10 px-5 rounded-xl bg-gradient-to-r from-blue-500 to-blue-600 text-white text-sm font-semibold shadow-md shadow-blue-500/25 hover:shadow-lg hover:shadow-blue-500/30 transition-all flex items-center gap-1.5"
            >
              Get Started <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="md:hidden w-10 h-10 rounded-xl flex items-center justify-center hover:bg-slate-100 dark:hover:bg-white/[0.06] transition-colors"
          >
            {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {menuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="md:hidden border-t border-slate-200/50 dark:border-white/[0.04] bg-white/95 dark:bg-[#0a0a0f]/95 backdrop-blur-xl px-5 py-4 space-y-1"
          >
            {["Features", "How It Works", "Demo", "Reviews"].map((label) => (
              <a
                key={label}
                href={`#${label.toLowerCase().replace(/ /g, "-")}`}
                onClick={() => setMenuOpen(false)}
                className="block text-sm font-medium text-slate-600 dark:text-slate-400 py-2.5 px-2 rounded-lg hover:bg-slate-50 dark:hover:bg-white/[0.04]"
              >
                {label}
              </a>
            ))}
            <div className="flex gap-3 pt-3">
              <Link
                href="/login"
                className="flex-1 h-10 rounded-xl border border-slate-200 dark:border-white/[0.1] text-sm font-semibold text-center flex items-center justify-center text-slate-700 dark:text-slate-300"
              >
                Sign In
              </Link>
              <Link
                href="/register"
                className="flex-1 h-10 rounded-xl bg-blue-500 text-white text-sm font-semibold flex items-center justify-center"
              >
                Sign Up
              </Link>
            </div>
          </motion.div>
        )}
      </nav>

      {/* ═══ HERO ═══ */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-slate-50 via-white to-blue-50/40 dark:from-[#050508] dark:via-[#080810] dark:to-[#050508]" />
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1200px] h-[600px] bg-gradient-radial from-blue-500/8 to-transparent rounded-full blur-3xl dark:from-blue-500/5" />
        <div className="absolute -bottom-32 -left-32 w-[500px] h-[500px] bg-emerald-500/5 dark:bg-emerald-500/3 rounded-full blur-3xl" />
        <FloatingParticles />

        <div className="relative max-w-7xl mx-auto px-5 lg:px-8 pt-16 pb-20 lg:pt-24 lg:pb-32">
          <div className="max-w-3xl mx-auto text-center">
            {/* Badge */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="mb-6"
            >
              <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-50 dark:bg-blue-500/[0.08] border border-blue-100 dark:border-blue-500/20 text-sm font-semibold text-blue-600 dark:text-blue-400">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                500+ active parking lots across Istanbul
              </span>
            </motion.div>

            {/* Headline */}
            <motion.h1
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="text-4xl sm:text-5xl lg:text-[64px] font-extrabold text-slate-900 dark:text-white tracking-tight leading-[1.08] mb-6"
            >
              Find parking in{" "}
              <span className="relative inline-block">
                <span className="bg-gradient-to-r from-blue-500 via-blue-500 to-cyan-500 bg-clip-text text-transparent">
                  seconds
                </span>
                <span className="absolute -bottom-1 left-0 right-0 h-3 bg-gradient-to-r from-blue-500/10 to-cyan-500/10 dark:from-blue-500/15 dark:to-cyan-500/15 rounded-sm -z-10" />
              </span>
              , not minutes.
            </motion.h1>

            {/* Subtitle */}
            <motion.p
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="text-lg sm:text-xl text-slate-500 dark:text-slate-400 leading-relaxed mb-8 max-w-2xl mx-auto"
            >
              Find open spots, reserve instantly, pay securely. The smartest
              parking platform powered by AI.
            </motion.p>

            {/* CTAs */}
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="flex flex-wrap gap-4 justify-center mb-14"
            >
              <Link href="/register">
                <motion.span
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="inline-flex items-center gap-2 h-13 px-8 rounded-2xl bg-gradient-to-r from-blue-500 to-blue-600 text-white text-[15px] font-semibold shadow-xl shadow-blue-500/25 hover:shadow-2xl hover:shadow-blue-500/30 transition-all cursor-pointer"
                >
                  Get Started Free <ArrowRight className="w-4 h-4" />
                </motion.span>
              </Link>
              <a href="#demo-section">
                <motion.span
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="inline-flex items-center gap-2 h-13 px-6 rounded-2xl border-2 border-slate-200 dark:border-white/[0.1] text-[15px] font-semibold text-slate-700 dark:text-slate-300 hover:border-slate-300 dark:hover:border-white/[0.2] transition-all cursor-pointer"
                >
                  <Play className="w-4 h-4" /> Try Demo
                </motion.span>
              </a>
            </motion.div>

            {/* Stats row */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.45 }}
              className="grid grid-cols-4 gap-6 lg:gap-8 max-w-2xl mx-auto"
            >
              {STATS.map((s) => (
                <div key={s.label}>
                  <p className="text-2xl sm:text-3xl font-bold font-mono text-slate-900 dark:text-white">
                    <AnimatedCounter
                      value={s.value}
                      suffix={s.suffix}
                      decimals={s.decimals}
                    />
                  </p>
                  <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">
                    {s.label}
                  </p>
                </div>
              ))}
            </motion.div>
          </div>
        </div>
      </section>

      {/* ═══ TRUSTED BY ═══ */}
      <section className="border-y border-slate-100 dark:border-white/[0.04] py-8">
        <div className="max-w-7xl mx-auto px-5 lg:px-8">
          <p className="text-center text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-6">
            Trusted by Industry Leaders
          </p>
          <div className="flex items-center justify-center gap-10 lg:gap-16 flex-wrap opacity-40 dark:opacity-20">
            {["ISPARK", "Parklio", "ParkWhiz", "SpotHero", "ParkMobile"].map(
              (name) => (
                <span
                  key={name}
                  className="text-lg font-bold text-slate-900 dark:text-white tracking-tight"
                >
                  {name}
                </span>
              )
            )}
          </div>
        </div>
      </section>

      {/* ═══ FEATURES — BENTO GRID ═══ */}
      <section id="features" className="py-20 lg:py-28">
        <div className="max-w-7xl mx-auto px-5 lg:px-8">
          <div className="text-center mb-14">
            <span className="inline-block px-3 py-1.5 rounded-full bg-emerald-50 dark:bg-emerald-500/[0.08] text-xs font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-widest mb-4">
              Features
            </span>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-slate-900 dark:text-white tracking-tight mb-4">
              Everything in one app
            </h2>
            <p className="text-base text-slate-500 dark:text-slate-400 max-w-lg mx-auto">
              Parking discovery for drivers, revenue management for operators
              — all in one platform.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {FEATURES.map((f, i) => {
              const Icon = f.icon;
              return (
                <motion.div
                  key={f.title}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-40px" }}
                  transition={{ duration: 0.5, delay: i * 0.08 }}
                  className={cn(
                    "group relative p-6 rounded-2xl bg-white dark:bg-white/[0.02] border border-slate-100 dark:border-white/[0.05] hover:border-slate-200 dark:hover:border-white/[0.1] transition-all duration-300 cursor-default overflow-hidden",
                    f.span
                  )}
                >
                  <div
                    className={cn(
                      "absolute inset-0 bg-gradient-to-br opacity-0 group-hover:opacity-100 transition-opacity duration-500",
                      f.bg
                    )}
                  />

                  <div className="relative">
                    <div className="w-12 h-12 rounded-xl bg-slate-50 dark:bg-white/[0.05] flex items-center justify-center mb-4 group-hover:shadow-lg transition-shadow">
                      <Icon className={cn("w-6 h-6", f.color)} />
                    </div>
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">
                      {f.title}
                    </h3>
                    <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
                      {f.desc}
                    </p>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ═══ HOW IT WORKS ═══ */}
      <section
        id="how"
        className="py-20 lg:py-28 bg-slate-50/80 dark:bg-white/[0.01] border-y border-slate-100 dark:border-white/[0.04]"
      >
        <div className="max-w-7xl mx-auto px-5 lg:px-8">
          <div className="text-center mb-14">
            <span className="inline-block px-3 py-1.5 rounded-full bg-violet-50 dark:bg-violet-500/[0.08] text-xs font-bold text-violet-600 dark:text-violet-400 uppercase tracking-widest mb-4">
              How It Works
            </span>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-slate-900 dark:text-white tracking-tight">
              Park in 3 easy steps
            </h2>
          </div>

          <div className="grid md:grid-cols-3 gap-8 lg:gap-12 relative">
            <div className="hidden md:block absolute top-[52px] left-[16%] right-[16%] h-[2px] bg-gradient-to-r from-blue-200 via-blue-300 to-blue-200 dark:from-blue-500/20 dark:via-blue-500/30 dark:to-blue-500/20" />

            {STEPS.map((s, i) => (
              <motion.div
                key={s.num}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{ duration: 0.5, delay: i * 0.15 }}
                className="text-center relative"
              >
                <div className="relative inline-block mb-6">
                  <div className="w-[72px] h-[72px] rounded-2xl bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center shadow-xl shadow-blue-500/20">
                    <s.Icon className="w-8 h-8 text-white" />
                  </div>
                  <span className="absolute -top-2 -right-2 w-7 h-7 rounded-full bg-white dark:bg-[#0a0a0f] border-2 border-blue-500 flex items-center justify-center text-[10px] font-bold font-mono text-blue-500 shadow-sm">
                    {s.num}
                  </span>
                </div>
                <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">
                  {s.title}
                </h3>
                <p className="text-sm text-slate-500 dark:text-slate-400 max-w-[260px] mx-auto leading-relaxed">
                  {s.desc}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══ FOR DRIVERS / FOR OPERATORS ═══ */}
      <section className="py-20 lg:py-28">
        <div className="max-w-7xl mx-auto px-5 lg:px-8">
          <div className="grid md:grid-cols-2 gap-6">
            {AUDIENCES.map((a, i) => (
              <motion.div
                key={a.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{ duration: 0.5, delay: i * 0.1 }}
                className="relative p-8 rounded-3xl bg-white dark:bg-white/[0.02] border border-slate-100 dark:border-white/[0.05] overflow-hidden group"
              >
                <div
                  className={cn(
                    "absolute top-0 left-0 right-0 h-1 bg-gradient-to-r",
                    a.color
                  )}
                />

                <div className="relative">
                  <div
                    className={cn(
                      "w-14 h-14 rounded-2xl bg-gradient-to-br flex items-center justify-center mb-5 shadow-lg",
                      a.color
                    )}
                  >
                    <a.Icon className="w-7 h-7 text-white" />
                  </div>

                  <h3 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">
                    {a.title}
                  </h3>
                  <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">
                    {a.desc}
                  </p>

                  <ul className="space-y-3">
                    {a.items.map((item) => (
                      <li key={item} className="flex items-center gap-3">
                        <div className="w-5 h-5 rounded-full bg-emerald-500/10 flex items-center justify-center shrink-0">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                        </div>
                        <span className="text-sm text-slate-600 dark:text-slate-300">
                          {item}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══ INTERACTIVE DEMO SECTION ═══ */}
      <section
        id="demo-section"
        className="py-20 lg:py-28 bg-gradient-to-b from-slate-50/80 to-white dark:from-white/[0.01] dark:to-[#050508] border-t border-slate-100 dark:border-white/[0.04]"
      >
        <div className="max-w-7xl mx-auto px-5 lg:px-8">
          <div className="text-center mb-12">
            <span className="inline-block px-3 py-1.5 rounded-full bg-blue-50 dark:bg-blue-500/[0.08] text-xs font-bold text-blue-600 dark:text-blue-400 uppercase tracking-widest mb-4">
              Interactive Demo
            </span>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-slate-900 dark:text-white tracking-tight mb-4">
              Try the app right now
            </h2>
            <p className="text-base text-slate-500 dark:text-slate-400 max-w-lg mx-auto">
              Tap the pins, reserve a spot, chat with AI, and explore
              the full booking flow — all inside this interactive demo.
            </p>
          </div>

          <div className="flex justify-center">
            <motion.div
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7 }}
            >
              <motion.div
                animate={{ y: [0, -8, 0] }}
                transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
              >
                <PhoneDemo />
              </motion.div>
            </motion.div>
          </div>

          {/* Hints */}
          <div className="flex items-center justify-center gap-8 mt-10 flex-wrap">
            {[
              { label: "Tap the pins", Icon: MapPin },
              { label: "Book a spot", Icon: Clock },
              { label: "Ask the AI", Icon: BotMessageSquare },
              { label: "Switch tabs", Icon: Layers },
            ].map((hint) => (
              <div
                key={hint.label}
                className="flex items-center gap-2 text-sm text-slate-400 dark:text-slate-500"
              >
                <hint.Icon className="w-4 h-4" />
                <span>{hint.label}</span>
              </div>
            ))}
          </div>

          <div className="text-center mt-10">
            <Link href="/register">
              <motion.span
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="inline-flex items-center gap-2 h-12 px-8 rounded-2xl bg-gradient-to-r from-blue-500 to-blue-600 text-white text-[15px] font-semibold shadow-lg shadow-blue-500/25 hover:shadow-xl transition-all cursor-pointer"
              >
                Create Account <ArrowRight className="w-4 h-4" />
              </motion.span>
            </Link>
          </div>
        </div>
      </section>

      {/* ═══ STATS ═══ */}
      <section className="py-20 lg:py-24">
        <div className="max-w-7xl mx-auto px-5 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-12">
            {STATS.map((s, i) => (
              <motion.div
                key={s.label}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="text-center"
              >
                <p className="text-4xl sm:text-5xl lg:text-6xl font-bold font-mono text-slate-900 dark:text-white tracking-tight">
                  <AnimatedCounter
                    value={s.value}
                    suffix={s.suffix}
                    decimals={s.decimals}
                  />
                </p>
                <p className="text-sm text-slate-400 dark:text-slate-500 mt-2 font-medium">
                  {s.label}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══ REVIEWS ═══ */}
      <section
        id="reviews"
        className="py-20 lg:py-28 bg-slate-50/80 dark:bg-white/[0.01] border-y border-slate-100 dark:border-white/[0.04]"
      >
        <div className="max-w-7xl mx-auto px-5 lg:px-8">
          <div className="text-center mb-14">
            <div className="flex items-center justify-center gap-1.5 mb-4">
              {[1, 2, 3, 4, 5].map((i) => (
                <Star
                  key={i}
                  className="w-6 h-6 text-amber-400 fill-amber-400"
                />
              ))}
            </div>
            <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white mb-2">
              4.8{" "}
              <span className="text-lg font-normal text-slate-400">/ 5</span>
            </h2>
            <p className="text-sm text-slate-500">Trusted by 50,000+ drivers</p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {REVIEWS.map((r, i) => (
              <motion.div
                key={r.name}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{ duration: 0.5, delay: i * 0.1 }}
                className="p-6 rounded-2xl bg-white dark:bg-white/[0.02] border border-slate-100 dark:border-white/[0.05] hover:shadow-lg hover:border-slate-200 dark:hover:border-white/[0.1] transition-all duration-300"
              >
                <div className="flex items-center gap-1 mb-3">
                  {Array.from({ length: r.rating }).map((_, si) => (
                    <Star
                      key={si}
                      className="w-4 h-4 text-amber-400 fill-amber-400"
                    />
                  ))}
                </div>
                <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed mb-5">
                  &ldquo;{r.text}&rdquo;
                </p>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center shadow-md shadow-blue-500/10">
                    <span className="text-xs font-bold text-white">
                      {r.avatar}
                    </span>
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-900 dark:text-white">
                      {r.name}
                    </p>
                    <p className="text-xs text-slate-400">{r.role}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══ CTA ═══ */}
      <section className="py-20 lg:py-24">
        <div className="max-w-4xl mx-auto px-5 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-blue-600 via-blue-600 to-blue-700 dark:from-blue-700 dark:to-blue-900 p-10 sm:p-14 text-center"
          >
            <div className="absolute top-0 right-0 w-64 h-64 bg-white/[0.04] rounded-full -translate-y-1/2 translate-x-1/2" />
            <div className="absolute bottom-0 left-0 w-40 h-40 bg-white/[0.04] rounded-full translate-y-1/2 -translate-x-1/2" />
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-gradient-radial from-white/[0.04] to-transparent rounded-full" />

            <div className="relative">
              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white tracking-tight mb-4">
                Start parking smarter
              </h2>
              <p className="text-base sm:text-lg text-blue-100/70 mb-8 max-w-md mx-auto">
                Sign up for free and find your first parking spot in seconds.
                No credit card required.
              </p>
              <div className="flex flex-wrap items-center justify-center gap-4">
                <Link href="/register">
                  <motion.span
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.97 }}
                    className="inline-flex items-center gap-2 h-13 px-8 rounded-2xl bg-white text-blue-600 text-[15px] font-bold shadow-xl hover:shadow-2xl transition-all cursor-pointer"
                  >
                    Sign Up Free <ArrowRight className="w-4 h-4" />
                  </motion.span>
                </Link>
                <Link href="/login">
                  <motion.span
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.97 }}
                    className="inline-flex items-center h-13 px-6 rounded-2xl border-2 border-white/25 text-white text-[15px] font-semibold hover:bg-white/10 transition-all cursor-pointer"
                  >
                    Sign In
                  </motion.span>
                </Link>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ═══ FOOTER ═══ */}
      <footer className="border-t border-slate-100 dark:border-white/[0.04] py-10">
        <div className="max-w-7xl mx-auto px-5 lg:px-8">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center">
                <Zap className="w-4 h-4 text-white fill-white" />
              </div>
              <span className="text-sm font-bold text-slate-900 dark:text-white">
                Octo<span className="text-blue-500">Park</span>
              </span>
            </div>

            <div className="flex items-center gap-6">
              {["Privacy", "Terms of Service", "Contact"].map((link) => (
                <a
                  key={link}
                  href="#"
                  className="text-xs text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition-colors"
                >
                  {link}
                </a>
              ))}
            </div>

            <p className="text-xs text-slate-400">
              &copy; 2026 OctoPark. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
