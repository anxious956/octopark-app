"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  MapPin,
  Star,
  Edit3,
  Power,
  Trash2,
  Zap,
  Shield,
  Home,
  Car,
  Accessibility,
  Droplets,
  DollarSign,
  ParkingSquare,
} from "lucide-react";
import { Button, Card, CardHeader, Badge, Modal } from "@/components/ui";
import { toast } from "@/components/ui/toast";
import { MOCK_PARKING_LOTS } from "@/lib/mock-data";
import { PARKING_LOT_TYPES, AMENITY_LABELS } from "@/constants";
import { cn, formatCurrency, getOccupancyLevel } from "@/lib/utils";
import type { Amenity } from "@/types";

const AMENITY_ICONS: Record<Amenity, typeof Zap> = {
  ev_charging: Zap,
  covered: Home,
  security: Shield,
  disabled_access: Accessibility,
  valet: Car,
  car_wash: Droplets,
};

const fadeUp = {
  hidden: { opacity: 0, y: 10 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.06, duration: 0.35 },
  }),
};

export default function LotDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  const lot = MOCK_PARKING_LOTS.find((l) => l.id === id);

  if (!lot) {
    return (
      <div className="min-h-dvh bg-bg-light dark:bg-bg-dark flex items-center justify-center p-6">
        <div className="text-center">
          <ParkingSquare className="w-12 h-12 text-text-tertiary mx-auto mb-3" />
          <h2 className="text-lg font-bold text-text-primary dark:text-text-dark-primary mb-1">
            Otopark Bulunamadi
          </h2>
          <p className="text-sm text-text-secondary dark:text-text-dark-secondary mb-4">
            Bu otopark mevcut degil veya silinmis olabilir.
          </p>
          <Button variant="primary" onClick={() => router.push("/lots")}>
            Otoparklara Don
          </Button>
        </div>
      </div>
    );
  }

  const occupancy = Math.round(
    ((lot.total_spots - lot.available_spots) / lot.total_spots) * 100
  );
  const level = getOccupancyLevel(lot.available_spots, lot.total_spots);

  const levelColors = {
    available: "bg-secondary",
    limited: "bg-amber",
    full: "bg-danger",
  };

  const levelLabels = {
    available: "Musait",
    limited: "Az Yer",
    full: "Dolu",
  };

  const handleDelete = () => {
    toast.success("Otopark silindi");
    setShowDeleteModal(false);
    router.push("/lots");
  };

  const handleToggleActive = () => {
    toast.success(
      lot.is_active ? "Otopark pasife alindi" : "Otopark aktif edildi"
    );
  };

  return (
    <div className="min-h-dvh bg-bg-light dark:bg-bg-dark">
      {/* Header */}
      <div className="sticky top-0 z-10 glass border-b border-border-light dark:border-border-dark px-4 py-3 safe-top">
        <div className="flex items-center gap-3">
          <button
            onClick={() => router.back()}
            className="w-9 h-9 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
            aria-label="Geri don"
          >
            <ArrowLeft className="w-4 h-4 text-text-primary dark:text-text-dark-primary" />
          </button>
          <div className="flex-1 min-w-0">
            <h1 className="text-base font-bold text-text-primary dark:text-text-dark-primary truncate">
              {lot.name}
            </h1>
          </div>
          <Badge
            variant={lot.is_active ? "secondary" : "default"}
            size="sm"
          >
            {lot.is_active ? "Aktif" : "Pasif"}
          </Badge>
        </div>
      </div>

      <div className="px-4 py-4 space-y-4">
        {/* Info Card */}
        <motion.div
          initial="hidden"
          animate="visible"
          variants={fadeUp}
          custom={0}
        >
          <Card variant="elevated" padding="lg">
            <div className="space-y-3">
              <div className="flex items-center gap-2 flex-wrap">
                <Badge variant="primary" size="sm">
                  {PARKING_LOT_TYPES[lot.type]}
                </Badge>
                {lot.is_24h && (
                  <Badge variant="default" size="sm">
                    7/24
                  </Badge>
                )}
              </div>
              <p className="text-sm text-text-secondary dark:text-text-dark-secondary flex items-start gap-1.5">
                <MapPin className="w-4 h-4 flex-shrink-0 mt-0.5" />
                {lot.address}, {lot.district}, {lot.city}
              </p>
              <div className="flex items-center gap-3 text-sm">
                <span className="flex items-center gap-1">
                  <Star className="w-4 h-4 text-amber fill-amber" />
                  <span className="font-semibold text-text-primary dark:text-text-dark-primary">
                    {lot.rating.toFixed(1)}
                  </span>
                  <span className="text-text-tertiary">
                    ({lot.review_count} degerlendirme)
                  </span>
                </span>
              </div>
              {lot.description && (
                <p className="text-sm text-text-secondary dark:text-text-dark-secondary leading-relaxed">
                  {lot.description}
                </p>
              )}
            </div>
          </Card>
        </motion.div>

        {/* Occupancy */}
        <motion.div
          initial="hidden"
          animate="visible"
          variants={fadeUp}
          custom={1}
        >
          <Card>
            <CardHeader title="Doluluk Durumu" />
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-3xl font-bold font-mono text-text-primary dark:text-text-dark-primary tabular-nums">
                  {occupancy}%
                </span>
                <Badge
                  variant={
                    level === "available"
                      ? "secondary"
                      : level === "limited"
                        ? "amber"
                        : "danger"
                  }
                  dot
                >
                  {levelLabels[level]}
                </Badge>
              </div>
              <div className="h-3 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${occupancy}%` }}
                  transition={{ duration: 0.8, ease: "easeOut" }}
                  className={cn("h-full rounded-full", levelColors[level])}
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="text-center p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50">
                  <p className="text-2xl font-bold font-mono text-secondary tabular-nums">
                    {lot.available_spots}
                  </p>
                  <p className="text-xs text-text-tertiary mt-0.5">Bos Yer</p>
                </div>
                <div className="text-center p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50">
                  <p className="text-2xl font-bold font-mono text-text-primary dark:text-text-dark-primary tabular-nums">
                    {lot.total_spots}
                  </p>
                  <p className="text-xs text-text-tertiary mt-0.5">
                    Toplam Kapasite
                  </p>
                </div>
              </div>
            </div>
          </Card>
        </motion.div>

        {/* Pricing */}
        <motion.div
          initial="hidden"
          animate="visible"
          variants={fadeUp}
          custom={2}
        >
          <Card>
            <CardHeader title="Fiyatlandirma" />
            <div className="space-y-2">
              {lot.pricing_rules.map((rule) => (
                <div
                  key={rule.id}
                  className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50"
                >
                  <div className="flex items-center gap-2">
                    <DollarSign className="w-4 h-4 text-primary" />
                    <div>
                      <p className="text-sm font-medium text-text-primary dark:text-text-dark-primary">
                        {rule.name}
                      </p>
                      <p className="text-xs text-text-tertiary capitalize">
                        {rule.type}
                      </p>
                    </div>
                  </div>
                  <span className="text-lg font-bold font-mono text-primary tabular-nums">
                    {formatCurrency(rule.amount)}
                  </span>
                </div>
              ))}
            </div>
          </Card>
        </motion.div>

        {/* Amenities */}
        <motion.div
          initial="hidden"
          animate="visible"
          variants={fadeUp}
          custom={3}
        >
          <Card>
            <CardHeader title="Olanaklar" />
            <div className="grid grid-cols-2 gap-2">
              {lot.amenities.map((amenity) => {
                const Icon = AMENITY_ICONS[amenity as Amenity];
                return (
                  <div
                    key={amenity}
                    className="flex items-center gap-2.5 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50"
                  >
                    {Icon && <Icon className="w-4 h-4 text-primary" />}
                    <span className="text-sm text-text-primary dark:text-text-dark-primary">
                      {AMENITY_LABELS[amenity as Amenity]}
                    </span>
                  </div>
                );
              })}
              {lot.amenities.length === 0 && (
                <p className="text-sm text-text-tertiary col-span-2 text-center py-4">
                  Henuz olanak eklenmemis
                </p>
              )}
            </div>
          </Card>
        </motion.div>

        {/* Actions */}
        <motion.div
          initial="hidden"
          animate="visible"
          variants={fadeUp}
          custom={4}
        >
          <div className="space-y-3 pb-6">
            <Button
              variant="primary"
              fullWidth
              size="lg"
              leftIcon={<Edit3 className="w-4 h-4" />}
              onClick={() =>
                toast.success("Duzenleme sayfasina yonlendiriliyorsunuz")
              }
            >
              Duzenle
            </Button>
            <Button
              variant="outline"
              fullWidth
              size="lg"
              leftIcon={<Power className="w-4 h-4" />}
              onClick={handleToggleActive}
            >
              {lot.is_active ? "Pasife Al" : "Aktif Et"}
            </Button>
            <Button
              variant="ghost"
              fullWidth
              size="lg"
              leftIcon={<Trash2 className="w-4 h-4" />}
              className="text-danger hover:bg-danger/5 dark:hover:bg-danger/10"
              onClick={() => setShowDeleteModal(true)}
            >
              Otoparki Sil
            </Button>
          </div>
        </motion.div>
      </div>

      {/* Delete Modal */}
      <Modal
        isOpen={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        title="Otoparki Sil"
        description="Bu otoparki silmek istediginizden emin misiniz? Bu islem geri alinamaz."
        size="sm"
        footer={
          <>
            <Button
              variant="ghost"
              onClick={() => setShowDeleteModal(false)}
            >
              Vazgec
            </Button>
            <Button variant="danger" onClick={handleDelete}>
              Sil
            </Button>
          </>
        }
      >
        <div />
      </Modal>
    </div>
  );
}
