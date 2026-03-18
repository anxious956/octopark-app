"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { ArrowLeft, Check, Clock } from "lucide-react";
import { Button, Input } from "@/components/ui";
import { toast } from "@/components/ui/toast";
import { AMENITY_LABELS } from "@/constants";
import { cn } from "@/lib/utils";
import type { ParkingLotType, Amenity } from "@/types";

const LOT_TYPES: { value: ParkingLotType; label: string; description: string }[] = [
  {
    value: "garage",
    label: "Kapali Garaj",
    description: "Cati altinda kapali alan",
  },
  {
    value: "open_lot",
    label: "Acik Otopark",
    description: "Acik hava park alani",
  },
  { value: "street", label: "Yol Kenari", description: "Cadde ustu park" },
  {
    value: "underground",
    label: "Yeralti",
    description: "Yeralti otopark",
  },
];

const AMENITY_OPTIONS: { value: Amenity; label: string }[] = [
  { value: "ev_charging", label: "EV Sarj" },
  { value: "covered", label: "Kapali Alan" },
  { value: "security", label: "Guvenlik" },
  { value: "disabled_access", label: "Engelli Erisimi" },
  { value: "valet", label: "Vale" },
  { value: "car_wash", label: "Araba Yikama" },
];

export default function NewLotPage() {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [name, setName] = useState("");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("Istanbul");
  const [type, setType] = useState<ParkingLotType>("garage");
  const [totalSpots, setTotalSpots] = useState("");
  const [hourlyRate, setHourlyRate] = useState("");
  const [amenities, setAmenities] = useState<Amenity[]>([]);
  const [is24h, setIs24h] = useState(false);

  const toggleAmenity = (amenity: Amenity) => {
    if (amenities.includes(amenity)) {
      setAmenities(amenities.filter((a) => a !== amenity));
    } else {
      setAmenities([...amenities, amenity]);
    }
  };

  const handleSubmit = async () => {
    if (!name.trim() || !address.trim() || !totalSpots || !hourlyRate) {
      toast.error("Lutfen tum alanları doldurunuz");
      return;
    }

    setIsSubmitting(true);
    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 1500));

    toast.success("Park alani basarıyla eklendi");
    router.push("/lots");
  };

  return (
    <div className="min-h-dvh bg-slate-50 dark:bg-slate-950">
      {/* Header */}
      <div className="sticky top-0 z-10 bg-white/50 dark:bg-slate-900/50 backdrop-blur-lg border-b border-slate-200 dark:border-slate-800">
        <div className="px-5 pt-6 pb-4 safe-top">
          <button
            onClick={() => router.back()}
            className="flex items-center gap-2 text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 transition-colors mb-4"
          >
            <ArrowLeft className="w-5 h-5" />
            <span className="font-medium">Geri Don</span>
          </button>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            Yeni Park Alani
          </h1>
        </div>
      </div>

      {/* Content */}
      <div className="px-5 py-5 pb-24">
        {/* Type Selector */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6"
        >
          <h2 className="font-semibold text-slate-900 dark:text-white mb-3">
            Alan Tipi
          </h2>
          <div className="grid grid-cols-2 gap-3">
            {LOT_TYPES.map((lotType) => (
              <button
                key={lotType.value}
                onClick={() => setType(lotType.value)}
                className={cn(
                  "p-4 rounded-xl border-2 transition-all text-left",
                  type === lotType.value
                    ? "border-blue-500 bg-blue-50 dark:bg-blue-950"
                    : "border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900"
                )}
              >
                <p className="font-semibold text-sm text-slate-900 dark:text-white">
                  {lotType.label}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  {lotType.description}
                </p>
              </button>
            ))}
          </div>
        </motion.div>

        {/* Basic Info */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
          className="mb-6 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5"
        >
          <h2 className="font-semibold text-slate-900 dark:text-white mb-4">
            Temel Bilgiler
          </h2>
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium text-slate-700 dark:text-slate-300 block mb-2">
                Alan Adı
              </label>
              <Input
                type="text"
                placeholder="Ornek: Taksim Otopark"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
            <div>
              <label className="text-sm font-medium text-slate-700 dark:text-slate-300 block mb-2">
                Adres
              </label>
              <Input
                type="text"
                placeholder="Sokak ve numara"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
              />
            </div>
            <div>
              <label className="text-sm font-medium text-slate-700 dark:text-slate-300 block mb-2">
                Sehir
              </label>
              <Input
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
              />
            </div>
          </div>
        </motion.div>

        {/* Capacity & Pricing */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="mb-6 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5"
        >
          <h2 className="font-semibold text-slate-900 dark:text-white mb-4">
            Kapasite ve Fiyatlandirma
          </h2>
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium text-slate-700 dark:text-slate-300 block mb-2">
                Toplam Park Yeri
              </label>
              <Input
                type="number"
                placeholder="Ornek: 50"
                value={totalSpots}
                onChange={(e) => setTotalSpots(e.target.value)}
              />
            </div>
            <div>
              <label className="text-sm font-medium text-slate-700 dark:text-slate-300 block mb-2">
                Saatlik Fiyat (TL)
              </label>
              <Input
                type="number"
                placeholder="Ornek: 75"
                value={hourlyRate}
                onChange={(e) => setHourlyRate(e.target.value)}
              />
            </div>
            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={is24h}
                onChange={(e) => setIs24h(e.target.checked)}
                className="w-5 h-5 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
              />
              <div className="flex-1">
                <span className="font-medium text-slate-900 dark:text-white">
                  24 Saat Acik
                </span>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Gece ve hafta sonunda acik
                </p>
              </div>
            </label>
          </div>
        </motion.div>

        {/* Amenities */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="mb-6 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5"
        >
          <h2 className="font-semibold text-slate-900 dark:text-white mb-4">
            Olanaklar
          </h2>
          <div className="grid grid-cols-2 gap-3">
            {AMENITY_OPTIONS.map((amenity) => (
              <button
                key={amenity.value}
                onClick={() => toggleAmenity(amenity.value)}
                className={cn(
                  "p-3 rounded-lg border-2 transition-all text-left",
                  amenities.includes(amenity.value)
                    ? "border-blue-500 bg-blue-50 dark:bg-blue-950"
                    : "border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700"
                )}
              >
                <div className="flex items-center gap-2">
                  {amenities.includes(amenity.value) && (
                    <Check className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                  )}
                  <span className="text-sm font-medium text-slate-900 dark:text-white">
                    {amenity.label}
                  </span>
                </div>
              </button>
            ))}
          </div>
        </motion.div>

        {/* Submit Buttons */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="fixed bottom-0 left-0 right-0 p-5 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800"
        >
          <div className="max-w-2xl mx-auto flex gap-3">
            <Button
              variant="outline"
              fullWidth
              onClick={() => router.back()}
              disabled={isSubmitting}
            >
              Iptal
            </Button>
            <Button
              fullWidth
              onClick={handleSubmit}
              disabled={isSubmitting}
              isLoading={isSubmitting}
            >
              Kaydet
            </Button>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
