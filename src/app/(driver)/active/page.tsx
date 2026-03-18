"use client";

import { useState, useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  MapPin,
  Navigation,
  Clock,
  Plus,
  Square,
  AlertCircle,
  Car,
} from "lucide-react";
import { Button, Card, Badge, Modal } from "@/components/ui";
import { toast } from "@/components/ui/toast";
import { cn, formatCurrency, formatDuration, formatPlate, formatTime } from "@/lib/utils";
import { MOCK_PARKING_LOTS } from "@/lib/mock-data";

export default function ActiveParkingPage() {
  const router = useRouter();
  const [showEndModal, setShowEndModal] = useState(false);
  const [showExtendModal, setShowExtendModal] = useState(false);
  const [isEnding, setIsEnding] = useState(false);
  const [selectedExtendMin, setSelectedExtendMin] = useState(60);

  // Mock active session data
  const lot = MOCK_PARKING_LOTS[0];
  const hourlyRate = lot.pricing_rules.find((r) => r.type === "hourly")?.amount ?? 60;
  const sessionStart = useMemo(() => new Date(Date.now() - 1000 * 60 * 47), []); // started 47 mins ago
  const sessionEnd = useMemo(() => new Date(Date.now() + 1000 * 60 * 73), []); // ends in 73 mins

  // Live timer
  const [now, setNow] = useState(new Date());
  useEffect(() => {
    const interval = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(interval);
  }, []);

  const totalDurationMs = sessionEnd.getTime() - sessionStart.getTime();
  const elapsedMs = now.getTime() - sessionStart.getTime();
  const remainingMs = Math.max(sessionEnd.getTime() - now.getTime(), 0);
  const progress = Math.min(elapsedMs / totalDurationMs, 1);

  const remainingMinutes = Math.floor(remainingMs / (1000 * 60));
  const remainingSeconds = Math.floor((remainingMs % (1000 * 60)) / 1000);

  const isExpiringSoon = remainingMinutes <= 15;
  const isExpired = remainingMs <= 0;

  const currentCost = useMemo(() => {
    const elapsedHours = Math.ceil(elapsedMs / (1000 * 60 * 60));
    return elapsedHours * hourlyRate;
  }, [elapsedMs, hourlyRate]);

  // Circular progress
  const circumference = 2 * Math.PI * 90;
  const dashoffset = circumference * (1 - progress);

  const handleEndSession = async () => {
    setIsEnding(true);
    await new Promise((r) => setTimeout(r, 1500));
    toast.success("Park oturumu sonlandirildi!");
    setIsEnding(false);
    setShowEndModal(false);
    router.push("/history");
  };

  return (
    <div className="min-h-dvh bg-bg-light dark:bg-bg-dark">
      {/* Header */}
      <div className="flex items-center gap-3 px-4 h-14 safe-top">
        <button
          onClick={() => router.back()}
          className="w-9 h-9 rounded-xl flex items-center justify-center hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
          aria-label="Geri"
        >
          <ArrowLeft className="w-5 h-5 text-text-primary dark:text-text-dark-primary" />
        </button>
        <div className="flex-1">
          <h1 className="text-base font-semibold text-text-primary dark:text-text-dark-primary">
            Aktif Park
          </h1>
        </div>
        <Badge variant={isExpiringSoon ? "amber" : "secondary"} dot>
          {isExpired ? "Sure Doldu" : "Aktif"}
        </Badge>
      </div>

      {/* Timer circle */}
      <div className="flex justify-center py-6">
        <div className="relative w-52 h-52">
          {/* Background circle */}
          <svg className="w-full h-full -rotate-90" viewBox="0 0 200 200">
            <circle
              cx="100"
              cy="100"
              r="90"
              fill="none"
              stroke="currentColor"
              strokeWidth="6"
              className="text-slate-100 dark:text-slate-800"
            />
            <motion.circle
              cx="100"
              cy="100"
              r="90"
              fill="none"
              strokeWidth="6"
              strokeLinecap="round"
              strokeDasharray={circumference}
              animate={{ strokeDashoffset: dashoffset }}
              transition={{ duration: 0.5, ease: "easeOut" }}
              className={cn(
                isExpired
                  ? "text-danger"
                  : isExpiringSoon
                  ? "text-amber"
                  : "text-primary"
              )}
              stroke="currentColor"
            />
          </svg>

          {/* Center text */}
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            {isExpired ? (
              <>
                <AlertCircle className="w-8 h-8 text-danger mb-1" />
                <span className="text-sm font-semibold text-danger">
                  Sure Doldu
                </span>
              </>
            ) : (
              <>
                <span className="text-xs text-text-tertiary mb-1">
                  Kalan sure
                </span>
                <span className="text-4xl font-bold font-mono text-text-primary dark:text-text-dark-primary tabular-nums">
                  {String(remainingMinutes).padStart(2, "0")}
                  <span className="text-text-tertiary animate-pulse">:</span>
                  {String(remainingSeconds).padStart(2, "0")}
                </span>
                <span className="text-xs text-text-tertiary mt-1">dakika</span>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Lot info card */}
      <div className="px-4 mb-4">
        <Card padding="md">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
              <MapPin className="w-5 h-5 text-primary" />
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="text-sm font-semibold text-text-primary dark:text-text-dark-primary truncate">
                {lot.name}
              </h3>
              <p className="text-xs text-text-secondary dark:text-text-dark-secondary truncate">
                {lot.address}
              </p>
            </div>
            <button
              onClick={() => {
                window.open(
                  `https://www.google.com/maps/dir/?api=1&destination=${lot.latitude},${lot.longitude}`,
                  "_blank"
                );
              }}
              className="w-9 h-9 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center"
              aria-label="Yol tarifi"
            >
              <Navigation className="w-4 h-4 text-primary" />
            </button>
          </div>
        </Card>
      </div>

      {/* Session details */}
      <div className="px-4 mb-6">
        <Card padding="md" className="space-y-3">
          <div className="flex items-center justify-between text-sm">
            <span className="text-text-secondary dark:text-text-dark-secondary flex items-center gap-2">
              <Clock className="w-4 h-4" /> Baslangic
            </span>
            <span className="font-medium font-mono text-text-primary dark:text-text-dark-primary tabular-nums">
              {formatTime(sessionStart)}
            </span>
          </div>
          <div className="flex items-center justify-between text-sm">
            <span className="text-text-secondary dark:text-text-dark-secondary flex items-center gap-2">
              <Clock className="w-4 h-4" /> Bitis
            </span>
            <span className="font-medium font-mono text-text-primary dark:text-text-dark-primary tabular-nums">
              {formatTime(sessionEnd)}
            </span>
          </div>
          <div className="flex items-center justify-between text-sm">
            <span className="text-text-secondary dark:text-text-dark-secondary flex items-center gap-2">
              <Car className="w-4 h-4" /> Arac
            </span>
            <span className="font-medium font-mono text-text-primary dark:text-text-dark-primary">
              34 ABC 123
            </span>
          </div>
          <div className="flex items-center justify-between text-sm pt-2 border-t border-border-light dark:border-border-dark">
            <span className="text-text-secondary dark:text-text-dark-secondary">
              Guncel ucret
            </span>
            <span className="text-lg font-bold font-mono text-primary tabular-nums">
              {formatCurrency(currentCost)}
            </span>
          </div>
        </Card>
      </div>

      {/* Actions */}
      <div className="px-4 space-y-3">
        <Button
          variant="primary"
          size="lg"
          fullWidth
          onClick={() => setShowExtendModal(true)}
          leftIcon={<Plus className="w-4 h-4" />}
          className="shadow-lg shadow-primary/20"
        >
          Sureyi Uzat
        </Button>

        <Button
          variant="outline"
          size="lg"
          fullWidth
          onClick={() => setShowEndModal(true)}
          leftIcon={<Square className="w-4 h-4" />}
          className="border-danger text-danger hover:bg-danger/5"
        >
          Parki Sonlandir
        </Button>
      </div>

      {/* End session modal */}
      <Modal
        isOpen={showEndModal}
        onClose={() => setShowEndModal(false)}
        title="Parki Sonlandir"
        description="Park oturumunuzu simdi sonlandirmak istiyor musunuz?"
        size="sm"
        footer={
          <>
            <Button variant="ghost" onClick={() => setShowEndModal(false)}>
              Vazgec
            </Button>
            <Button
              variant="danger"
              isLoading={isEnding}
              onClick={handleEndSession}
            >
              Sonlandir
            </Button>
          </>
        }
      >
        <Card variant="outlined" padding="sm" className="mt-2">
          <div className="flex items-center justify-between text-sm">
            <span className="text-text-secondary dark:text-text-dark-secondary">
              Odenecek tutar
            </span>
            <span className="font-bold font-mono text-text-primary dark:text-text-dark-primary tabular-nums">
              {formatCurrency(currentCost)}
            </span>
          </div>
        </Card>
      </Modal>

      {/* Extend session modal */}
      <Modal
        isOpen={showExtendModal}
        onClose={() => setShowExtendModal(false)}
        title="Sureyi Uzat"
        description="Ne kadar uzatmak istersiniz?"
        size="sm"
        footer={
          <>
            <Button variant="ghost" onClick={() => setShowExtendModal(false)}>
              Vazgec
            </Button>
            <Button
              variant="primary"
              onClick={() => {
                toast.success(`Sure ${formatDuration(selectedExtendMin)} uzatildi`);
                setShowExtendModal(false);
              }}
            >
              +{formatCurrency((selectedExtendMin / 60) * hourlyRate)} - Uzat
            </Button>
          </>
        }
      >
        <div className="space-y-2 mt-2">
          {[30, 60, 120].map((min) => (
            <button
              key={min}
              onClick={() => setSelectedExtendMin(min)}
              className={cn(
                "w-full flex items-center justify-between p-3 rounded-xl border-2 transition-all",
                selectedExtendMin === min
                  ? "border-primary bg-primary/5 dark:bg-primary/10"
                  : "border-border-default dark:border-border-dark hover:border-primary/40 hover:bg-primary/5"
              )}
            >
              <span className="text-sm font-medium text-text-primary dark:text-text-dark-primary">
                {formatDuration(min)}
              </span>
              <span className="text-sm font-bold font-mono text-primary tabular-nums">
                +{formatCurrency((min / 60) * hourlyRate)}
              </span>
            </button>
          ))}
        </div>
      </Modal>
    </div>
  );
}
