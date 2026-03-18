"use client";

import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  User,
  Bell,
  Moon,
  LogOut,
  ChevronRight,
  Sun,
} from "lucide-react";
import { Avatar, Button, Badge, Modal } from "@/components/ui";
import { toast } from "@/components/ui/toast";
import { useAuthStore } from "@/stores/auth-store";
import { cn } from "@/lib/utils";
import { useTheme } from "next-themes";

const MENU_ITEMS = [
  { icon: User, label: "Profil", href: "#profile", divider: false },
  { icon: Bell, label: "Bildirim Tercihleri", href: "#notifications", divider: false },
  { icon: Moon, label: "Tema", href: "#theme", divider: false },
  { icon: LogOut, label: "Cikis Yap", href: "#logout", divider: true },
];

export default function SettingsPage() {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);

  // Prevent hydration mismatch
  useEffect(() => {
    setMounted(true);
  }, []);

  const handleLogout = () => {
    logout();
    toast.success("Basarıyla cikis yapildi");
    router.push("/login");
  };

  return (
    <div className="min-h-dvh bg-slate-50 dark:bg-slate-950">
      {/* Header */}
      <div className="sticky top-0 z-10 bg-white/50 dark:bg-slate-900/50 backdrop-blur-lg border-b border-slate-200 dark:border-slate-800">
        <div className="px-5 pt-6 pb-4 safe-top">
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            Ayarlar
          </h1>
        </div>
      </div>

      {/* Content */}
      <div className="px-5 py-5 pb-8">
        {/* Profile Card */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-5 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5"
        >
          <div className="flex items-center gap-4">
            <Avatar name={user?.full_name || "Operator"} size="lg" />
            <div className="flex-1">
              <p className="font-semibold text-slate-900 dark:text-white">
                {user?.full_name || "Operator"}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {user?.email || "operator@example.com"}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Isletmeci Hesabi
              </p>
            </div>
          </div>
        </motion.div>

        {/* Settings Menu */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="space-y-3 mb-5"
        >
          {/* Notifications */}
          <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-blue-100 dark:bg-blue-950 flex items-center justify-center">
                  <Bell className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                </div>
                <div>
                  <p className="font-semibold text-slate-900 dark:text-white">
                    Bildirimler
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Push bildirimlerini yönetin
                  </p>
                </div>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={notificationsEnabled}
                  onChange={(e) => setNotificationsEnabled(e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-slate-300 peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600" />
              </label>
            </div>
          </div>

          {/* Theme Toggle */}
          {mounted && (
            <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-amber-100 dark:bg-amber-950 flex items-center justify-center">
                    {theme === "dark" ? (
                      <Moon className="w-5 h-5 text-amber-600 dark:text-amber-400" />
                    ) : (
                      <Sun className="w-5 h-5 text-amber-600" />
                    )}
                  </div>
                  <div>
                    <p className="font-semibold text-slate-900 dark:text-white">
                      Tema
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {theme === "dark" ? "Koyu Mod" : "Acik Mod"}
                    </p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => setTheme("light")}
                    className={cn(
                      "px-3 py-1.5 rounded-lg font-medium text-sm transition-colors",
                      theme === "light"
                        ? "bg-blue-600 text-white"
                        : "bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300"
                    )}
                  >
                    Acik
                  </button>
                  <button
                    onClick={() => setTheme("dark")}
                    className={cn(
                      "px-3 py-1.5 rounded-lg font-medium text-sm transition-colors",
                      theme === "dark"
                        ? "bg-blue-600 text-white"
                        : "bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300"
                    )}
                  >
                    Koyu
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Danger Zone */}
          <div className="bg-white dark:bg-slate-900 rounded-xl border border-red-200 dark:border-red-900 p-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-red-100 dark:bg-red-950 flex items-center justify-center">
                  <LogOut className="w-5 h-5 text-red-600 dark:text-red-400" />
                </div>
                <div>
                  <p className="font-semibold text-slate-900 dark:text-white">
                    Cikis Yap
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Hesabinizdan ayrilmak
                  </p>
                </div>
              </div>
              <Button
                onClick={() => setShowLogoutModal(true)}
                className="gap-2 bg-red-600 hover:bg-red-700 text-white"
              >
                Cikis
              </Button>
            </div>
          </div>
        </motion.div>

        {/* Info */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="text-center text-xs text-slate-500 dark:text-slate-400"
        >
          <p>OctoPark v1.0.0</p>
          <p className="mt-1">Akilli sehir park yonetim platformu</p>
        </motion.div>
      </div>

      {/* Logout Confirmation Modal */}
      <Modal
        isOpen={showLogoutModal}
        onClose={() => setShowLogoutModal(false)}
        title="Hesabinizdan Cikis Yapmak Istediginize Emin Misiniz?"
      >
        <div className="space-y-4">
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Cikis yaptiktan sonra yeniden giris yapmaniz gerekecektir.
          </p>
          <div className="flex gap-3">
            <Button
              variant="outline"
              fullWidth
              onClick={() => setShowLogoutModal(false)}
            >
              Iptal
            </Button>
            <Button
              fullWidth
              className="bg-red-600 hover:bg-red-700"
              onClick={handleLogout}
            >
              Cikis Yap
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
