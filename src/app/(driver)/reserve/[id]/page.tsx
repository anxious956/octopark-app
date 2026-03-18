"use client";

import { useState, useMemo, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft,
  Calendar,
  Clock,
  Car,
  CreditCard,
  Check,
  MapPin,
  Star,
  Plus,
  ChevronRight,
  Shield,
  AlertCircle,
} from "lucide-react";
import Link from "next/link";
import { Button, Card, Badge, Input } from "@/components/ui";
import { toast } from "@/components/ui/toast";
import {
  cn,
  formatCurrency,
  formatDuration,
  calculateDurationMinutes,
  calculateEstimatedCost,
  formatPlate,
} from "@/lib/utils";
import { BOOKING_STEPS, PARKING_LOT_TYPES } from "@/constants";
import { MOCK_PARKING_LOTS, MOCK_VEHICLES } from "@/lib/mock-data";
import { useBookingStore } from "@/stores/booking-store";

const STEP_ICONS = [Calendar, Car, AlertCircle, CreditCard];

export default function ReservePage() {
  const params = useParams();
  const router = useRouter();
  const lotId = params.id as string;

  const lot = MOCK_PARKING_LOTS.find((l) => l.id === lotId);
  const hourlyRate = lot?.pricing_rules.find((r) => r.type === "hourly")?.amount ?? 0;

  const [currentStep, setCurrentStep] = useState(0);
  const [startDate, setStartDate] = useState("");
  const [startTime, setStartTime] = useState("");
  const [endDate, setEndDate] = useState("");
  const [endTime, setEndTime] = useState("");
  const [selectedVehicle, setSelectedVehicle] = useState(
    MOCK_VEHICLES.find((v) => v.is_default)?.id ?? null
  );
  const [newPlate, setNewPlate] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Set default dates
  const now = new Date();
  const defaultStartDate = now.toISOString().split("T")[0];
  const roundedMinutes = Math.ceil(now.getMinutes() / 15) * 15;
  const defaultStartHour = roundedMinutes >= 60 ? now.getHours() + 1 : now.getHours();
  const defaultStartMin = roundedMinutes >= 60 ? 0 : roundedMinutes;
  const defaultStartTime = `${String(defaultStartHour % 24).padStart(2, "0")}:${String(defaultStartMin).padStart(2, "0")}`;

  const effectiveStartDate = startDate || defaultStartDate;
  const effectiveStartTime = startTime || defaultStartTime;
  const effectiveEndDate = endDate || effectiveStartDate;
  const effectiveEndTime = endTime || (() => {
    const d = new Date(now);
    d.setHours(d.getHours() + 2);
    const endRoundedMin = Math.ceil(d.getMinutes() / 15) * 15;
    const endHour = endRoundedMin >= 60 ? d.getHours() + 1 : d.getHours();
    const endMin = endRoundedMin >= 60 ? 0 : endRoundedMin;
    return `${String(endHour % 24).padStart(2, "0")}:${String(endMin).padStart(2, "0")}`;
  })();

  const duration = useMemo(() => {
    const start = new Date(`${effectiveStartDate}T${effectiveStartTime}`);
    const end = new Date(`${effectiveEndDate}T${effectiveEndTime}`);
    if (isNaN(start.getTime()) || isNaN(end.getTime()) || end <= start) return 0;
    return calculateDurationMinutes(start, end);
  }, [effectiveStartDate, effectiveStartTime, effectiveEndDate, effectiveEndTime]);

  const estimatedCost = useMemo(() => {
    return calculateEstimatedCost(duration, hourlyRate);
  }, [duration, hourlyRate]);

  const vehiclePlate = useMemo(() => {
    if (selectedVehicle) {
      return MOCK_VEHICLES.find((v) => v.id === selectedVehicle)?.plate ?? "";
    }
    return newPlate;
  }, [selectedVehicle, newPlate]);

  const canProceed = useCallback(() => {
    switch (currentStep) {
      case 0:
        return duration > 0;
      case 1:
        return !!vehiclePlate;
      case 2:
        return true;
      case 3:
        return true;
      default:
        return false;
    }
  }, [currentStep, duration, vehiclePlate]);

  const handleSubmit = async () => {
    setIsSubmitting(true);
    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 1500));
    toast.success("Rezervasyon olusturuldu!");
    setIsSubmitting(false);
    router.push("/active");
  };

  if (!lot) {
    return (
      <div className="min-h-dvh flex items-center justify-center bg-bg-light dark:bg-bg-dark">
        <div className="text-center">
          <p className="text-text-secondary">Otopark bulunamadi</p>
          <Link href="/map">
            <Button variant="primary" className="mt-4">
              Haritaya Don
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-dvh bg-bg-light dark:bg-bg-dark">
      {/* Header */}
      <div className="sticky top-0 z-10 glass border-b border-border-light dark:border-border-dark safe-top">
        <div className="flex items-center gap-3 px-4 h-14">
          <button
            onClick={() => {
              if (currentStep > 0) setCurrentStep((s) => s - 1);
              else router.back();
            }}
            className="w-9 h-9 rounded-xl flex items-center justify-center hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
            aria-label="Geri"
          >
            <ArrowLeft className="w-5 h-5 text-text-primary dark:text-text-dark-primary" />
          </button>
          <div className="flex-1 min-w-0">
            <h1 className="text-base font-semibold text-text-primary dark:text-text-dark-primary truncate">
              {lot.name}
            </h1>
            <p className="text-xs text-text-tertiary truncate">{BOOKING_STEPS[currentStep].title}</p>
          </div>
        </div>

        {/* Step indicator */}
        <div className="flex gap-1.5 px-4 pb-3" role="progressbar" aria-valuenow={currentStep + 1} aria-valuemin={1} aria-valuemax={BOOKING_STEPS.length} aria-label={`Adim ${currentStep + 1} / ${BOOKING_STEPS.length}: ${BOOKING_STEPS[currentStep].title}`}>
          {BOOKING_STEPS.map((step, i) => (
            <div
              key={step.id}
              className={cn(
                "h-1 flex-1 rounded-full transition-all duration-300",
                i <= currentStep ? "bg-primary" : "bg-slate-200 dark:bg-slate-700"
              )}
            />
          ))}
        </div>
      </div>

      {/* Content */}
      <div className="px-4 py-5">
        <AnimatePresence mode="wait">
          {/* Step 0: Date & Time */}
          {currentStep === 0 && (
            <motion.div
              key="step0"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-5"
            >
              <div>
                <h2 className="text-lg font-bold text-text-primary dark:text-text-dark-primary mb-1">
                  Tarih ve Saat
                </h2>
                <p className="text-sm text-text-secondary dark:text-text-dark-secondary">
                  Park sure araligini belirleyin
                </p>
              </div>

              <Card padding="lg">
                <div className="space-y-4">
                  <div>
                    <label className="text-sm font-medium text-text-primary dark:text-text-dark-primary mb-1.5 block">
                      Baslangic
                    </label>
                    <div className="grid grid-cols-2 gap-3">
                      <Input
                        type="date"
                        value={effectiveStartDate}
                        onChange={(e) => setStartDate(e.target.value)}
                        min={defaultStartDate}
                        leftIcon={<Calendar className="h-4 w-4" />}
                      />
                      <Input
                        type="time"
                        value={effectiveStartTime}
                        onChange={(e) => setStartTime(e.target.value)}
                        step={900}
                        leftIcon={<Clock className="h-4 w-4" />}
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-sm font-medium text-text-primary dark:text-text-dark-primary mb-1.5 block">
                      Bitis
                    </label>
                    <div className="grid grid-cols-2 gap-3">
                      <Input
                        type="date"
                        value={effectiveEndDate}
                        onChange={(e) => setEndDate(e.target.value)}
                        min={effectiveStartDate}
                        leftIcon={<Calendar className="h-4 w-4" />}
                      />
                      <Input
                        type="time"
                        value={effectiveEndTime}
                        onChange={(e) => setEndTime(e.target.value)}
                        step={900}
                        leftIcon={<Clock className="h-4 w-4" />}
                      />
                    </div>
                  </div>
                </div>
              </Card>

              {/* Duration summary */}
              {duration > 0 && (
                <motion.div
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex items-center justify-between px-4 py-3 rounded-xl bg-primary/5 dark:bg-primary/10 border border-primary/20"
                >
                  <span className="text-sm text-text-secondary dark:text-text-dark-secondary">
                    Toplam sure
                  </span>
                  <span className="text-sm font-semibold text-primary">
                    {formatDuration(duration)}
                  </span>
                </motion.div>
              )}
            </motion.div>
          )}

          {/* Step 1: Vehicle */}
          {currentStep === 1 && (
            <motion.div
              key="step1"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-5"
            >
              <div>
                <h2 className="text-lg font-bold text-text-primary dark:text-text-dark-primary mb-1">
                  Arac Secimi
                </h2>
                <p className="text-sm text-text-secondary dark:text-text-dark-secondary">
                  Park edecek aracinizi secin
                </p>
              </div>

              <div className="space-y-2">
                {MOCK_VEHICLES.map((vehicle) => (
                  <motion.button
                    key={vehicle.id}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => {
                      setSelectedVehicle(vehicle.id);
                      setNewPlate("");
                    }}
                    className={cn(
                      "w-full flex items-center gap-3 p-4 rounded-xl border-2 transition-all text-left",
                      selectedVehicle === vehicle.id
                        ? "border-primary bg-primary/5 dark:bg-primary/10"
                        : "border-border-default dark:border-border-dark"
                    )}
                  >
                    <div
                      className={cn(
                        "w-10 h-10 rounded-xl flex items-center justify-center",
                        selectedVehicle === vehicle.id
                          ? "bg-primary text-white"
                          : "bg-slate-100 dark:bg-slate-800 text-text-tertiary"
                      )}
                    >
                      <Car className="w-5 h-5" />
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-semibold text-text-primary dark:text-text-dark-primary">
                        {vehicle.brand} {vehicle.model}
                      </p>
                      <p className="text-xs text-text-secondary dark:text-text-dark-secondary font-mono">
                        {formatPlate(vehicle.plate)}
                      </p>
                    </div>
                    {selectedVehicle === vehicle.id && (
                      <div className="w-5 h-5 rounded-full bg-primary flex items-center justify-center">
                        <Check className="w-3 h-3 text-white" />
                      </div>
                    )}
                    {vehicle.is_default && (
                      <Badge variant="primary" size="sm">
                        Varsayilan
                      </Badge>
                    )}
                  </motion.button>
                ))}
              </div>

              {/* New plate */}
              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-border-default dark:border-border-dark" />
                </div>
                <div className="relative flex justify-center text-xs">
                  <span className="bg-bg-light dark:bg-bg-dark px-3 text-text-tertiary">
                    veya yeni plaka girin
                  </span>
                </div>
              </div>

              <Input
                placeholder="34 ABC 123"
                value={newPlate}
                onChange={(e) => {
                  setNewPlate(e.target.value.toUpperCase());
                  setSelectedVehicle(null);
                }}
                leftIcon={<Car className="h-4 w-4" />}
                inputSize="lg"
              />
            </motion.div>
          )}

          {/* Step 2: Summary */}
          {currentStep === 2 && (
            <motion.div
              key="step2"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-5"
            >
              <div>
                <h2 className="text-lg font-bold text-text-primary dark:text-text-dark-primary mb-1">
                  Rezervasyon Ozeti
                </h2>
                <p className="text-sm text-text-secondary dark:text-text-dark-secondary">
                  Detaylari kontrol edin
                </p>
              </div>

              <Card padding="lg" className="space-y-4">
                {/* Lot info */}
                <div className="flex items-center gap-3 pb-3 border-b border-border-light dark:border-border-dark">
                  <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                    <MapPin className="w-5 h-5 text-primary" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-text-primary dark:text-text-dark-primary truncate">
                      {lot.name}
                    </p>
                    <p className="text-xs text-text-secondary dark:text-text-dark-secondary truncate">
                      {lot.address}
                    </p>
                  </div>
                </div>

                {/* Details */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-text-secondary dark:text-text-dark-secondary flex items-center gap-2">
                      <Calendar className="w-4 h-4" /> Tarih
                    </span>
                    <span className="font-medium text-text-primary dark:text-text-dark-primary">
                      {effectiveStartDate}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-text-secondary dark:text-text-dark-secondary flex items-center gap-2">
                      <Clock className="w-4 h-4" /> Saat
                    </span>
                    <span className="font-medium text-text-primary dark:text-text-dark-primary">
                      {effectiveStartTime} - {effectiveEndTime}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-text-secondary dark:text-text-dark-secondary flex items-center gap-2">
                      <Clock className="w-4 h-4" /> Sure
                    </span>
                    <span className="font-medium text-text-primary dark:text-text-dark-primary">
                      {formatDuration(duration)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-text-secondary dark:text-text-dark-secondary flex items-center gap-2">
                      <Car className="w-4 h-4" /> Arac
                    </span>
                    <span className="font-medium font-mono text-text-primary dark:text-text-dark-primary">
                      {formatPlate(vehiclePlate)}
                    </span>
                  </div>
                </div>

                {/* Price breakdown */}
                <div className="pt-3 border-t border-border-light dark:border-border-dark space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-text-secondary dark:text-text-dark-secondary">
                      {Math.ceil(duration / 60)} saat x {formatCurrency(hourlyRate)}
                    </span>
                    <span className="text-text-primary dark:text-text-dark-primary">
                      {formatCurrency(estimatedCost)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-base pt-2 border-t border-dashed border-border-light dark:border-border-dark">
                    <span className="font-semibold text-text-primary dark:text-text-dark-primary">
                      Toplam
                    </span>
                    <span className="text-xl font-bold font-mono text-primary tabular-nums">
                      {formatCurrency(estimatedCost)}
                    </span>
                  </div>
                </div>
              </Card>

              {/* Cancellation policy */}
              <div className="flex items-start gap-2.5 px-4 py-3 rounded-xl bg-amber-light/50 dark:bg-amber/10 border border-amber/20">
                <AlertCircle className="w-4 h-4 text-amber mt-0.5 flex-shrink-0" />
                <p className="text-xs text-amber-700 dark:text-amber-300 leading-relaxed">
                  Baslangic saatinden 1 saat oncesine kadar ucretsiz iptal
                  edebilirsiniz. Sonrasinda ucretin %50&apos;si tahsil edilir.
                </p>
              </div>
            </motion.div>
          )}

          {/* Step 3: Payment */}
          {currentStep === 3 && (
            <motion.div
              key="step3"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-5"
            >
              <div>
                <h2 className="text-lg font-bold text-text-primary dark:text-text-dark-primary mb-1">
                  Odeme
                </h2>
                <p className="text-sm text-text-secondary dark:text-text-dark-secondary">
                  Odeme yonteminizi secin
                </p>
              </div>

              {/* Saved cards */}
              <div className="space-y-2">
                <motion.button
                  whileTap={{ scale: 0.98 }}
                  className="w-full flex items-center gap-3 p-4 rounded-xl border-2 border-primary bg-primary/5 dark:bg-primary/10 text-left"
                >
                  <div className="w-10 h-10 rounded-xl bg-primary text-white flex items-center justify-center">
                    <CreditCard className="w-5 h-5" />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-semibold text-text-primary dark:text-text-dark-primary">
                      **** **** **** 4242
                    </p>
                    <p className="text-xs text-text-secondary dark:text-text-dark-secondary">
                      Visa - 12/27
                    </p>
                  </div>
                  <div className="w-5 h-5 rounded-full bg-primary flex items-center justify-center">
                    <Check className="w-3 h-3 text-white" />
                  </div>
                </motion.button>

                <button className="w-full flex items-center gap-3 p-4 rounded-xl border-2 border-dashed border-border-default dark:border-border-dark hover:border-primary/50 transition-colors text-left">
                  <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-text-tertiary">
                    <Plus className="w-5 h-5" />
                  </div>
                  <p className="text-sm font-medium text-text-secondary dark:text-text-dark-secondary">
                    Yeni kart ekle
                  </p>
                </button>
              </div>

              {/* Security note */}
              <div className="flex items-center gap-2 text-xs text-text-tertiary">
                <Shield className="w-3.5 h-3.5" />
                <span>Odemeleriniz SSL ile korunmaktadir</span>
              </div>

              {/* Total */}
              <Card variant="elevated" padding="md">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-text-secondary dark:text-text-dark-secondary">
                    Odenecek Tutar
                  </span>
                  <span className="text-2xl font-bold font-mono text-primary tabular-nums">
                    {formatCurrency(estimatedCost)}
                  </span>
                </div>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Bottom action */}
      <div className="fixed bottom-0 left-0 right-0 z-20 glass border-t border-border-light dark:border-border-dark px-4 py-3 safe-bottom">
        {currentStep < 3 ? (
          <Button
            variant="primary"
            size="lg"
            fullWidth
            disabled={!canProceed()}
            onClick={() => setCurrentStep((s) => s + 1)}
            rightIcon={<ChevronRight className="w-4 h-4" />}
            className="shadow-lg shadow-primary/20"
          >
            Devam Et
          </Button>
        ) : (
          <Button
            variant="primary"
            size="lg"
            fullWidth
            isLoading={isSubmitting}
            onClick={handleSubmit}
            leftIcon={<Check className="w-4 h-4" />}
            className="shadow-lg shadow-primary/20"
          >
            {formatCurrency(estimatedCost)} - Onayla ve Ode
          </Button>
        )}
      </div>
    </div>
  );
}
