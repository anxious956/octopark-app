"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Bell,
  BellOff,
  CalendarClock,
  AlertCircle,
  CheckCircle2,
  Clock,
} from "lucide-react";
import { EmptyState, Button } from "@/components/ui";
import { cn, formatRelativeTime } from "@/lib/utils";
import type { NotificationType } from "@/types";

interface Notification {
  id: string;
  type: NotificationType;
  title: string;
  body: string;
  is_read: boolean;
  created_at: string;
}

const NOTIFICATION_CONFIG: Record<NotificationType, { icon: typeof Bell; bgIcon: string; bgLight: string }> = {
  reservation_reminder: { icon: CalendarClock, bgIcon: "bg-primary/10", bgLight: "bg-primary/5 dark:bg-primary/10" },
  time_expiring: { icon: AlertCircle, bgIcon: "bg-amber-100 dark:bg-amber-900/30", bgLight: "bg-amber-50 dark:bg-amber-900/20" },
  payment_success: { icon: CheckCircle2, bgIcon: "bg-emerald-100 dark:bg-emerald-900/30", bgLight: "bg-emerald-50 dark:bg-emerald-900/20" },
  new_reservation: { icon: Bell, bgIcon: "bg-primary/10", bgLight: "bg-primary/5 dark:bg-primary/10" },
  lot_full: { icon: AlertCircle, bgIcon: "bg-red-100 dark:bg-red-900/30", bgLight: "bg-red-50 dark:bg-red-900/20" },
};

const MOCK_NOTIFICATIONS: Notification[] = [
  {
    id: "n1",
    type: "time_expiring",
    title: "Sure Dolmak Uzere",
    body: "Taksim Otopark'taki park suresi 15 dakika icinde sona erecek.",
    is_read: false,
    created_at: new Date(Date.now() - 1000 * 60 * 5).toISOString(),
  },
  {
    id: "n2",
    type: "payment_success",
    title: "Odeme Basarili",
    body: "Nisantasi Park icin 160,00 TL odeme basariyla tamamlandi.",
    is_read: false,
    created_at: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(),
  },
  {
    id: "n3",
    type: "reservation_reminder",
    title: "Rezervasyon Hatirlatma",
    body: "Taksim Otopark icin rezervasyonunuz 30 dakika sonra baslayacak.",
    is_read: false,
    created_at: new Date(Date.now() - 1000 * 60 * 60 * 3).toISOString(),
  },
  {
    id: "n4",
    type: "payment_success",
    title: "Odeme Basarili",
    body: "Kadikoy Rihtim Otopark icin 105,00 TL odeme basariyla tamamlandi.",
    is_read: true,
    created_at: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(),
  },
  {
    id: "n5",
    type: "lot_full",
    title: "Alan Doluyor",
    body: "Taksim Otopark %90 kapasiteye ulasti. Baska alanlar arayiniz.",
    is_read: true,
    created_at: new Date(Date.now() - 1000 * 60 * 60 * 48).toISOString(),
  },
  {
    id: "n6",
    type: "new_reservation",
    title: "Eski Rezervasyoniniz",
    body: "Nisantasi Park'ta sozlesme yapildi, detaylar icin bakiniz.",
    is_read: true,
    created_at: new Date(Date.now() - 1000 * 60 * 60 * 72).toISOString(),
  },
  {
    id: "n7",
    type: "reservation_reminder",
    title: "Rezervasyon Hatirlatma",
    body: "Mecidiyekoy Tower Park icin rezervasyonunuz bugun 18:00'de baslayacak.",
    is_read: true,
    created_at: new Date(Date.now() - 1000 * 60 * 60 * 168).toISOString(),
  },
  {
    id: "n8",
    type: "time_expiring",
    title: "Sure Sona Erdi",
    body: "Karakoy Otopark'taki park suresi sona erdi. Aracinizi cikarniz.",
    is_read: true,
    created_at: new Date(Date.now() - 1000 * 60 * 60 * 240).toISOString(),
  },
];

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<Notification[]>(MOCK_NOTIFICATIONS);

  const unreadCount = notifications.filter((n) => !n.is_read).length;

  const markAllRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
  };

  const markRead = (id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, is_read: true } : n))
    );
  };

  return (
    <div className="min-h-dvh bg-bg-light dark:bg-bg-dark pb-24">
      {/* Sticky Header */}
      <div className="sticky top-0 z-10 bg-white/80 dark:bg-slate-900/80 backdrop-blur-2xl safe-top border-b border-black/5 dark:border-white/5">
        <div className="px-5 pt-4 pb-3">
          <div className="flex items-center justify-between gap-3">
            <h1 className="text-[20px] font-bold text-text-primary dark:text-text-dark-primary tracking-tight">
              Bildirimler
            </h1>
            {unreadCount > 0 && (
              <span className="px-2.5 py-1 bg-danger/10 text-danger text-[11px] font-semibold rounded-full">
                {unreadCount}
              </span>
            )}
          </div>

          {unreadCount > 0 && (
            <Button variant="ghost" size="sm" fullWidth className="mt-3" onClick={markAllRead}>
              Tumunu Oku
            </Button>
          )}
        </div>
      </div>

      {/* Notifications List */}
      <div className="px-5 py-4 space-y-2">
        {notifications.length === 0 ? (
          <EmptyState
            icon={<BellOff className="w-6 h-6" />}
            title="Bildirim Yok"
            description="Henuz bildiriminiz bulunmuyor."
          />
        ) : (
          <AnimatePresence mode="popLayout">
            {notifications.map((notification, i) => {
              const config = NOTIFICATION_CONFIG[notification.type];
              const NotifIcon = config.icon;

              return (
                <motion.div
                  key={notification.id}
                  layout
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ delay: i * 0.03 }}
                  className="overflow-hidden"
                >
                  <button
                    onClick={() => markRead(notification.id)}
                    className={cn(
                      "w-full text-left px-4 py-3.5 rounded-2xl transition-all active:scale-[0.98]",
                      notification.is_read
                        ? "bg-white/40 dark:bg-slate-800/20"
                        : "bg-white dark:bg-slate-800 border border-black/5 dark:border-white/5"
                    )}
                  >
                    <div className="flex items-start gap-3">
                      {/* Icon */}
                      <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0", config.bgIcon)}>
                        <NotifIcon className="w-5 h-5" />
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2 mb-0.5">
                          <h3 className={cn(
                            "text-[14px] font-semibold truncate",
                            notification.is_read
                              ? "text-text-secondary dark:text-text-dark-secondary"
                              : "text-text-primary dark:text-text-dark-primary"
                          )}>
                            {notification.title}
                          </h3>
                          {!notification.is_read && (
                            <span className="w-2 h-2 rounded-full bg-primary flex-shrink-0" />
                          )}
                        </div>

                        <p className="text-[12px] text-text-tertiary line-clamp-2 mb-1.5">
                          {notification.body}
                        </p>

                        <span className="text-[10px] text-text-tertiary">
                          {formatRelativeTime(notification.created_at)}
                        </span>
                      </div>
                    </div>
                  </button>
                </motion.div>
              );
            })}
          </AnimatePresence>
        )}
      </div>
    </div>
  );
}
