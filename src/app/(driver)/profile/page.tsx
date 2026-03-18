"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  User,
  Mail,
  Phone,
  Car,
  CreditCard,
  Bell,
  Moon,
  LogOut,
  ChevronRight,
  Shield,
  HelpCircle,
  FileText,
  Star,
  Trash2,
  Plus,
} from "lucide-react";
import Link from "next/link";
import { Avatar, Button, Card, Badge, Modal, Input } from "@/components/ui";
import { toast } from "@/components/ui/toast";
import { supabase, isSupabaseMock } from "@/lib/supabase/client";
import { useAuthStore } from "@/stores/auth-store";
import { cn, formatPlate } from "@/lib/utils";
import { MOCK_VEHICLES } from "@/lib/mock-data";
import { useTheme } from "next-themes";

export default function ProfilePage() {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [showVehicleModal, setShowVehicleModal] = useState(false);
  const [showAddVehicle, setShowAddVehicle] = useState(false);
  const [newPlate, setNewPlate] = useState("");
  const [newBrand, setNewBrand] = useState("");
  const [newModel, setNewModel] = useState("");
  const [newColor, setNewColor] = useState("");

  useEffect(() => { setMounted(true); }, []);

  const handleLogout = async () => {
    if (!isSupabaseMock()) {
      await supabase.auth.signOut();
    }
    logout();
    toast.success("Cikis yapildi");
    window.location.href = "/login";
  };

  const displayName = user?.full_name || "Kullanici";
  const displayEmail = user?.email || "—";
  const displayRole = user?.role === "operator" ? "Isletmeci" : "Surucu";
  const isDark = mounted ? resolvedTheme === "dark" : false;

  return (
    <div className="min-h-dvh bg-bg-light dark:bg-bg-dark pb-24">
      {/* Header */}
      <div className="sticky top-0 z-10 bg-white/80 dark:bg-slate-900/80 backdrop-blur-2xl safe-top border-b border-black/5 dark:border-white/5 px-5 pt-4 pb-3">
        <h1 className="text-[20px] font-bold text-text-primary dark:text-text-dark-primary tracking-tight">
          Profil
        </h1>
      </div>

      {/* User card */}
      <div className="px-5 pt-4 pb-2">
        <motion.div
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-3.5 px-4 py-4 rounded-2xl bg-white dark:bg-slate-800/60 border border-black/5 dark:border-white/5 active:scale-[0.98] transition-transform"
        >
          <Avatar name={displayName} size="xl" />
          <div className="flex-1 min-w-0">
            <h2 className="text-[16px] font-bold text-text-primary dark:text-text-dark-primary truncate">
              {displayName}
            </h2>
            <p className="text-[12px] text-text-tertiary truncate">
              {displayEmail}
            </p>
            <span className="inline-block mt-1.5 text-[10px] font-semibold text-primary bg-primary/10 dark:bg-primary/15 px-2.5 py-0.5 rounded-full">
              {displayRole}
            </span>
          </div>
        </motion.div>
      </div>

      {/* Menu sections */}
      <div className="px-5 space-y-5 pb-8 pt-4">
        {/* Hesap section */}
        <motion.div
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0 }}
        >
          <h3 className="text-[11px] font-semibold text-text-tertiary uppercase tracking-wider mb-2 pl-1">
            Hesap
          </h3>
          <div className="rounded-2xl bg-white dark:bg-slate-800/50 border border-black/5 dark:border-white/5 overflow-hidden">
            {/* Profile info */}
            <div className="flex items-center gap-3 px-4 py-3 active:bg-slate-50 dark:active:bg-slate-700/50 transition-colors cursor-pointer border-b border-slate-100 dark:border-slate-700/30">
              <div className="w-8 h-8 rounded-xl bg-slate-100 dark:bg-slate-700/50 flex items-center justify-center flex-shrink-0">
                <User className="w-[16px] h-[16px] text-text-secondary dark:text-text-dark-secondary" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-[14px] font-medium text-text-primary dark:text-text-dark-primary">Profil Bilgileri</p>
                <p className="text-[11px] text-text-tertiary mt-0.5">Ad, telefon, e-posta</p>
              </div>
              <ChevronRight className="w-4 h-4 text-text-tertiary flex-shrink-0" />
            </div>

            {/* Vehicles */}
            <div
              className="flex items-center gap-3 px-4 py-3 active:bg-slate-50 dark:active:bg-slate-700/50 transition-colors cursor-pointer border-b border-slate-100 dark:border-slate-700/30"
              onClick={() => setShowVehicleModal(true)}
            >
              <div className="w-8 h-8 rounded-xl bg-slate-100 dark:bg-slate-700/50 flex items-center justify-center flex-shrink-0">
                <Car className="w-[16px] h-[16px] text-text-secondary dark:text-text-dark-secondary" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-[14px] font-medium text-text-primary dark:text-text-dark-primary">Araclarim</p>
                <p className="text-[11px] text-text-tertiary mt-0.5">{MOCK_VEHICLES.length} arac kayitli</p>
              </div>
              <ChevronRight className="w-4 h-4 text-text-tertiary flex-shrink-0" />
            </div>

            {/* Payment methods */}
            <Link href="/payments" className="flex items-center gap-3 px-4 py-3 active:bg-slate-50 dark:active:bg-slate-700/50 transition-colors cursor-pointer">
              <div className="w-8 h-8 rounded-xl bg-slate-100 dark:bg-slate-700/50 flex items-center justify-center flex-shrink-0">
                <CreditCard className="w-[16px] h-[16px] text-text-secondary dark:text-text-dark-secondary" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-[14px] font-medium text-text-primary dark:text-text-dark-primary">Odeme Yontemleri</p>
                <p className="text-[11px] text-text-tertiary mt-0.5">Kart ekle veya yonet</p>
              </div>
              <ChevronRight className="w-4 h-4 text-text-tertiary flex-shrink-0" />
            </Link>
          </div>
        </motion.div>

        {/* Tercihler section */}
        <motion.div
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
        >
          <h3 className="text-[11px] font-semibold text-text-tertiary uppercase tracking-wider mb-2 pl-1">
            Tercihler
          </h3>
          <div className="rounded-2xl bg-white dark:bg-slate-800/50 border border-black/5 dark:border-white/5 overflow-hidden">
            {/* Notifications */}
            <Link href="/notifications" className="flex items-center gap-3 px-4 py-3 active:bg-slate-50 dark:active:bg-slate-700/50 transition-colors cursor-pointer border-b border-slate-100 dark:border-slate-700/30">
              <div className="w-8 h-8 rounded-xl bg-slate-100 dark:bg-slate-700/50 flex items-center justify-center flex-shrink-0">
                <Bell className="w-[16px] h-[16px] text-text-secondary dark:text-text-dark-secondary" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-[14px] font-medium text-text-primary dark:text-text-dark-primary">Bildirimler</p>
                <p className="text-[11px] text-text-tertiary mt-0.5">Push, e-posta, SMS</p>
              </div>
              <ChevronRight className="w-4 h-4 text-text-tertiary flex-shrink-0" />
            </Link>

            {/* Dark mode toggle */}
            <div
              className="flex items-center gap-3 px-4 py-3 active:bg-slate-50 dark:active:bg-slate-700/50 transition-colors cursor-pointer"
              onClick={() => setTheme(isDark ? "light" : "dark")}
            >
              <div className="w-8 h-8 rounded-xl bg-slate-100 dark:bg-slate-700/50 flex items-center justify-center flex-shrink-0">
                <Moon className="w-[16px] h-[16px] text-text-secondary dark:text-text-dark-secondary" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-[14px] font-medium text-text-primary dark:text-text-dark-primary">Karanlik Mod</p>
                <p className="text-[11px] text-text-tertiary mt-0.5">
                  {mounted ? (isDark ? "Acik" : "Kapali") : "—"}
                </p>
              </div>
              {mounted && (
                <div
                  className={cn(
                    "w-[42px] h-[26px] rounded-full transition-colors relative",
                    isDark ? "bg-primary" : "bg-slate-200 dark:bg-slate-700"
                  )}
                >
                  <motion.div
                    animate={{ x: isDark ? 18 : 3 }}
                    transition={{ type: "spring", stiffness: 400, damping: 25 }}
                    className="absolute top-[3px] w-5 h-5 rounded-full bg-white shadow-sm"
                  />
                </div>
              )}
            </div>
          </div>
        </motion.div>

        {/* Destek section */}
        <motion.div
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <h3 className="text-[11px] font-semibold text-text-tertiary uppercase tracking-wider mb-2 pl-1">
            Destek
          </h3>
          <div className="rounded-2xl bg-white dark:bg-slate-800/50 border border-black/5 dark:border-white/5 overflow-hidden">
            <div className="flex items-center gap-3 px-4 py-3 active:bg-slate-50 dark:active:bg-slate-700/50 transition-colors cursor-pointer border-b border-slate-100 dark:border-slate-700/30">
              <div className="w-8 h-8 rounded-xl bg-slate-100 dark:bg-slate-700/50 flex items-center justify-center flex-shrink-0">
                <HelpCircle className="w-[16px] h-[16px] text-text-secondary dark:text-text-dark-secondary" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-[14px] font-medium text-text-primary dark:text-text-dark-primary">Yardim Merkezi</p>
              </div>
              <ChevronRight className="w-4 h-4 text-text-tertiary flex-shrink-0" />
            </div>
            <div className="flex items-center gap-3 px-4 py-3 active:bg-slate-50 dark:active:bg-slate-700/50 transition-colors cursor-pointer border-b border-slate-100 dark:border-slate-700/30">
              <div className="w-8 h-8 rounded-xl bg-slate-100 dark:bg-slate-700/50 flex items-center justify-center flex-shrink-0">
                <FileText className="w-[16px] h-[16px] text-text-secondary dark:text-text-dark-secondary" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-[14px] font-medium text-text-primary dark:text-text-dark-primary">Kullanim Kosullari</p>
              </div>
              <ChevronRight className="w-4 h-4 text-text-tertiary flex-shrink-0" />
            </div>
            <div className="flex items-center gap-3 px-4 py-3 active:bg-slate-50 dark:active:bg-slate-700/50 transition-colors cursor-pointer">
              <div className="w-8 h-8 rounded-xl bg-slate-100 dark:bg-slate-700/50 flex items-center justify-center flex-shrink-0">
                <Shield className="w-[16px] h-[16px] text-text-secondary dark:text-text-dark-secondary" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-[14px] font-medium text-text-primary dark:text-text-dark-primary">Gizlilik Politikasi</p>
              </div>
              <ChevronRight className="w-4 h-4 text-text-tertiary flex-shrink-0" />
            </div>
          </div>
        </motion.div>

        {/* Logout */}
        <motion.div
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <Button
            variant="danger"
            size="lg"
            fullWidth
            leftIcon={<LogOut className="w-4 h-4" />}
            onClick={() => setShowLogoutModal(true)}
          >
            Cikis Yap
          </Button>
        </motion.div>

        <p className="text-center text-[10px] text-text-tertiary">
          OctoPark v0.1.0
        </p>
      </div>

      {/* Vehicle Modal */}
      <Modal
        isOpen={showVehicleModal}
        onClose={() => { setShowVehicleModal(false); setShowAddVehicle(false); }}
        title="Araclarim"
        size="md"
      >
        <div className="space-y-2.5">
          {MOCK_VEHICLES.map((vehicle) => (
            <div key={vehicle.id} className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50">
              <div className="w-10 h-10 rounded-xl bg-primary/10 dark:bg-primary/15 flex items-center justify-center flex-shrink-0">
                <Car className="w-5 h-5 text-primary" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <p className="text-[13px] font-bold font-mono text-text-primary dark:text-text-dark-primary">{formatPlate(vehicle.plate)}</p>
                  {vehicle.is_default && (
                    <span className="text-[9px] font-semibold text-primary bg-primary/10 px-1.5 py-0.5 rounded-full">Varsayilan</span>
                  )}
                </div>
                <p className="text-[11px] text-text-secondary dark:text-text-dark-secondary">{vehicle.brand} {vehicle.model} - {vehicle.color}</p>
              </div>
              <div className="flex items-center gap-1">
                {!vehicle.is_default && (
                  <button onClick={() => toast.success("Varsayilan arac degistirildi")} className="w-8 h-8 rounded-lg flex items-center justify-center active:bg-slate-200 dark:active:bg-slate-700 transition-colors">
                    <Star className="w-3.5 h-3.5 text-text-tertiary" />
                  </button>
                )}
                <button onClick={() => toast.success("Arac silindi")} className="w-8 h-8 rounded-lg flex items-center justify-center active:bg-danger/10 transition-colors">
                  <Trash2 className="w-3.5 h-3.5 text-danger" />
                </button>
              </div>
            </div>
          ))}

          <AnimatePresence>
            {showAddVehicle ? (
              <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
                <div className="p-4 rounded-xl border border-border-default dark:border-border-dark space-y-3">
                  <Input label="Plaka" placeholder="34 ABC 123" value={newPlate} onChange={(e) => setNewPlate(e.target.value)} />
                  <div className="grid grid-cols-2 gap-3">
                    <Input label="Marka" placeholder="BMW" value={newBrand} onChange={(e) => setNewBrand(e.target.value)} />
                    <Input label="Model" placeholder="3 Serisi" value={newModel} onChange={(e) => setNewModel(e.target.value)} />
                  </div>
                  <Input label="Renk" placeholder="Siyah" value={newColor} onChange={(e) => setNewColor(e.target.value)} />
                  <div className="flex gap-2">
                    <Button variant="ghost" size="sm" onClick={() => setShowAddVehicle(false)}>Vazgec</Button>
                    <Button variant="primary" size="sm" onClick={() => {
                      if (!newPlate.trim()) { toast.error("Plaka zorunludur"); return; }
                      toast.success("Arac eklendi");
                      setShowAddVehicle(false);
                      setNewPlate(""); setNewBrand(""); setNewModel(""); setNewColor("");
                    }}>Kaydet</Button>
                  </div>
                </div>
              </motion.div>
            ) : (
              <Button variant="outline" fullWidth size="md" leftIcon={<Plus className="w-4 h-4" />} onClick={() => setShowAddVehicle(true)}>Yeni Arac Ekle</Button>
            )}
          </AnimatePresence>
        </div>
      </Modal>

      {/* Logout Modal */}
      <Modal
        isOpen={showLogoutModal}
        onClose={() => setShowLogoutModal(false)}
        title="Cikis Yap"
        description="Hesabinizdan cikis yapmak istediginizden emin misiniz?"
        size="sm"
        footer={
          <>
            <Button variant="ghost" onClick={() => setShowLogoutModal(false)}>Vazgec</Button>
            <Button variant="danger" onClick={handleLogout}>Cikis Yap</Button>
          </>
        }
      >
        <div />
      </Modal>
    </div>
  );
}
