"use client";

import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  CreditCard,
  Plus,
  Eye,
  EyeOff,
  Trash2,
  Loader2,
} from "lucide-react";
import { Button, Modal, Input, EmptyState } from "@/components/ui";
import { cn, formatCurrency } from "@/lib/utils";
import { toast } from "@/components/ui/toast";

type TabFilter = "history" | "cards";

interface MockPayment {
  id: string;
  lot_name: string;
  lot_address: string;
  date: string;
  amount: number;
  status: "completed" | "pending" | "refunded";
}

interface MockCard {
  id: string;
  brand: "visa" | "mastercard" | "amex";
  last4: string;
  exp_month: number;
  exp_year: number;
  cardholder_name: string;
  is_default: boolean;
}

const MOCK_PAYMENTS: MockPayment[] = [
  {
    id: "pay1",
    lot_name: "Taksim Otopark",
    lot_address: "Siraselviler Cd. No:12",
    date: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(),
    amount: 120,
    status: "completed",
  },
  {
    id: "pay2",
    lot_name: "Nisantasi Park",
    lot_address: "Tesvikiye Cd. No:45",
    date: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(),
    amount: 160,
    status: "completed",
  },
  {
    id: "pay3",
    lot_name: "Kadikoy Rihtim Otopark",
    lot_address: "Rihtim Cd. No:78",
    date: new Date(Date.now() - 1000 * 60 * 60 * 72).toISOString(),
    amount: 105,
    status: "completed",
  },
  {
    id: "pay4",
    lot_name: "Levent Metro Park",
    lot_address: "Buyukdere Cd. No:185",
    date: new Date(Date.now() - 1000 * 60 * 60 * 96).toISOString(),
    amount: 90,
    status: "refunded",
  },
  {
    id: "pay5",
    lot_name: "Mecidiyekoy Tower Park",
    lot_address: "Buyukdere Cd. No:100",
    date: new Date(Date.now() - 1000 * 60 * 60 * 168).toISOString(),
    amount: 270,
    status: "completed",
  },
];

const MOCK_CARDS: MockCard[] = [
  {
    id: "card1",
    brand: "visa",
    last4: "4242",
    exp_month: 12,
    exp_year: 2026,
    cardholder_name: "Ahmet Yilmaz",
    is_default: true,
  },
  {
    id: "card2",
    brand: "mastercard",
    last4: "5555",
    exp_month: 8,
    exp_year: 2025,
    cardholder_name: "Ahmet Yilmaz",
    is_default: false,
  },
];

const BRAND_COLORS: Record<string, { bg: string; text: string }> = {
  visa: { bg: "bg-blue-50 dark:bg-blue-950/30", text: "text-blue-700 dark:text-blue-300" },
  mastercard: { bg: "bg-red-50 dark:bg-red-950/30", text: "text-red-700 dark:text-red-300" },
  amex: { bg: "bg-emerald-50 dark:bg-emerald-950/30", text: "text-emerald-700 dark:text-emerald-300" },
};

function PaymentHistoryTab() {
  const [selectedPayment, setSelectedPayment] = useState<string | null>(null);

  const totalSpent = useMemo(
    () => MOCK_PAYMENTS.filter((p) => p.status === "completed").reduce((sum, p) => sum + p.amount, 0),
    []
  );

  return (
    <div className="space-y-3">
      {/* Summary Card */}
      <div className="px-5 py-3.5 rounded-2xl bg-primary/5 dark:bg-primary/10 border border-primary/10 dark:border-primary/20">
        <div className="flex items-center justify-between mb-1">
          <span className="text-[11px] text-text-tertiary font-medium uppercase tracking-wide">Toplam Harcama</span>
          <CreditCard className="w-4 h-4 text-primary" />
        </div>
        <p className="text-[24px] font-bold font-mono text-primary tabular-nums">
          {formatCurrency(totalSpent)}
        </p>
      </div>

      {/* Payments List */}
      <div className="space-y-2">
        {MOCK_PAYMENTS.length === 0 ? (
          <EmptyState
            icon={<CreditCard className="w-6 h-6" />}
            title="Odeme Gecmisi Bulunamadi"
            description="Henuz herhangi bir odeme yapilmamistir."
          />
        ) : (
          <AnimatePresence mode="popLayout">
            {MOCK_PAYMENTS.map((payment, i) => {
              const statusConfig = {
                completed: { label: "Tamamlandi", color: "text-emerald-600 dark:text-emerald-400", bg: "bg-emerald-50 dark:bg-emerald-900/20" },
                pending: { label: "Bekliyor", color: "text-amber-600 dark:text-amber-400", bg: "bg-amber-50 dark:bg-amber-900/20" },
                refunded: { label: "Iade", color: "text-slate-600 dark:text-slate-400", bg: "bg-slate-100 dark:bg-slate-800" },
              }[payment.status];

              const paymentDate = new Date(payment.date);
              const relativeTime = (() => {
                const diffMs = Date.now() - paymentDate.getTime();
                const diffMins = Math.floor(diffMs / (1000 * 60));
                const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
                const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

                if (diffMins < 60) return `${diffMins} dk once`;
                if (diffHours < 24) return `${diffHours} saat once`;
                if (diffDays < 7) return `${diffDays} gun once`;
                return paymentDate.toLocaleDateString("tr-TR");
              })();

              return (
                <motion.div
                  key={payment.id}
                  layout
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ delay: i * 0.03 }}
                  className="overflow-hidden"
                >
                  <button
                    onClick={() => setSelectedPayment(selectedPayment === payment.id ? null : payment.id)}
                    className="w-full text-left px-4 py-3.5 rounded-2xl bg-white dark:bg-slate-800/40 border border-slate-100 dark:border-slate-700/30 active:scale-[0.98] transition-all"
                  >
                    <div className="flex items-start gap-3">
                      {/* Card Icon */}
                      <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-900/20 flex items-center justify-center flex-shrink-0">
                        <CreditCard className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2 mb-0.5">
                          <h3 className="text-[14px] font-semibold text-text-primary dark:text-text-dark-primary truncate">
                            {payment.lot_name}
                          </h3>
                          <span className={cn("text-[10px] font-semibold px-2 py-0.5 rounded-full flex-shrink-0", statusConfig.bg, statusConfig.color)}>
                            {statusConfig.label}
                          </span>
                        </div>

                        <p className="text-[11px] text-text-tertiary truncate">{payment.lot_address}</p>

                        <div className="flex items-center justify-between mt-2 pt-2 border-t border-slate-100 dark:border-slate-700/30">
                          <span className="text-[11px] text-text-tertiary">{relativeTime}</span>
                          <span className="text-[15px] font-bold font-mono text-text-primary dark:text-text-dark-primary tabular-nums">
                            {formatCurrency(payment.amount)}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Expanded Details */}
                    <AnimatePresence>
                      {selectedPayment === payment.id && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: "auto" }}
                          exit={{ opacity: 0, height: 0 }}
                          transition={{ duration: 0.2 }}
                          className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-700/30 space-y-2"
                        >
                          <div className="flex items-center justify-between text-[12px]">
                            <span className="text-text-tertiary">Islem ID</span>
                            <span className="font-mono text-text-primary dark:text-text-dark-primary">#{payment.id.slice(-8)}</span>
                          </div>
                          <div className="flex items-center justify-between text-[12px]">
                            <span className="text-text-tertiary">Tarih</span>
                            <span className="text-text-primary dark:text-text-dark-primary">
                              {paymentDate.toLocaleDateString("tr-TR", { year: "numeric", month: "long", day: "numeric" })}
                            </span>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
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

function CardsTab() {
  const [isAddingCard, setIsAddingCard] = useState(false);
  const [cardForm, setCardForm] = useState({
    cardNumber: "",
    expiryDate: "",
    cvc: "",
    cardholder: "",
  });
  const [isLoading, setIsLoading] = useState(false);
  const [visibleCardIds, setVisibleCardIds] = useState<Set<string>>(new Set());

  const handleAddCard = async () => {
    if (!cardForm.cardNumber || !cardForm.expiryDate || !cardForm.cvc || !cardForm.cardholder) {
      toast.error("Lutfen tum alanlari doldurunuz");
      return;
    }

    setIsLoading(true);
    await new Promise((resolve) => setTimeout(resolve, 1500));
    setIsLoading(false);

    toast.success("Kart basariyla eklendi");
    setCardForm({ cardNumber: "", expiryDate: "", cvc: "", cardholder: "" });
    setIsAddingCard(false);
  };

  const toggleVisibility = (cardId: string) => {
    setVisibleCardIds((prev) => {
      const next = new Set(prev);
      if (next.has(cardId)) {
        next.delete(cardId);
      } else {
        next.add(cardId);
      }
      return next;
    });
  };

  return (
    <div className="space-y-3">
      {/* Add Card Button */}
      <Button
        variant="primary"
        size="lg"
        fullWidth
        leftIcon={<Plus className="w-5 h-5" />}
        onClick={() => setIsAddingCard(true)}
      >
        Yeni Kart Ekle
      </Button>

      {/* Cards List */}
      <div className="space-y-2">
        {MOCK_CARDS.length === 0 ? (
          <EmptyState
            icon={<CreditCard className="w-6 h-6" />}
            title="Kart Bulunamadi"
            description="Odeme icin bir kart ekleyiniz."
          />
        ) : (
          <AnimatePresence mode="popLayout">
            {MOCK_CARDS.map((card, i) => {
              const brandColors = BRAND_COLORS[card.brand];
              const isVisible = visibleCardIds.has(card.id);

              return (
                <motion.div
                  key={card.id}
                  layout
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ delay: i * 0.03 }}
                  className="overflow-hidden"
                >
                  <div className={cn("px-4 py-4 rounded-2xl border transition-all", brandColors.bg, "border-current border-opacity-20")}>
                    {/* Card Header */}
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex-1">
                        <p className={cn("text-[12px] font-semibold uppercase tracking-wide", brandColors.text)}>
                          {card.brand.charAt(0).toUpperCase() + card.brand.slice(1)}
                        </p>
                        <p className="text-[15px] font-semibold text-text-primary dark:text-text-dark-primary mt-0.5">
                          {card.cardholder_name}
                        </p>
                      </div>

                      {card.is_default && (
                        <span className="px-2 py-1 bg-white dark:bg-slate-800 text-[10px] font-semibold rounded-full text-text-primary dark:text-text-dark-primary">
                          Varsayilan
                        </span>
                      )}
                    </div>

                    {/* Card Number */}
                    <div className="mb-4">
                      <p className="text-[13px] text-text-tertiary mb-1.5">Kart Numarasi</p>
                      <div className="flex items-center gap-2 font-mono">
                        <span className="text-[15px] font-bold text-text-primary dark:text-text-dark-primary">
                          {isVisible ? `•••• •••• •••• ${card.last4}` : "•••• •••• •••• " + card.last4}
                        </span>
                        <button
                          onClick={() => toggleVisibility(card.id)}
                          className="p-1.5 hover:bg-black/5 dark:hover:bg-white/5 rounded-lg transition-colors"
                        >
                          {isVisible ? (
                            <EyeOff className="w-4 h-4 text-text-tertiary" />
                          ) : (
                            <Eye className="w-4 h-4 text-text-tertiary" />
                          )}
                        </button>
                      </div>
                    </div>

                    {/* Card Details */}
                    <div className="flex items-center justify-between text-[12px] mb-4">
                      <span className="text-text-tertiary">Gecerlilik</span>
                      <span className="font-mono text-text-primary dark:text-text-dark-primary">
                        {String(card.exp_month).padStart(2, "0")}/{card.exp_year.toString().slice(-2)}
                      </span>
                    </div>

                    {/* Actions */}
                    <div className="flex gap-2">
                      {!card.is_default && (
                        <Button variant="ghost" size="sm" fullWidth>
                          Varsayilan Yap
                        </Button>
                      )}
                      <Button variant="danger" size="icon" leftIcon={<Trash2 className="w-4 h-4" />} />
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        )}
      </div>

      {/* Add Card Modal */}
      <Modal isOpen={isAddingCard} onClose={() => setIsAddingCard(false)} title="Yeni Kart Ekle" size="md">
        <div className="space-y-4">
          <Input
            label="Kart Sahibi Adi"
            placeholder="Adini Soyadini Giriniz"
            value={cardForm.cardholder}
            onChange={(e) => setCardForm({ ...cardForm, cardholder: e.target.value })}
          />

          <Input
            label="Kart Numarasi"
            placeholder="1234 5678 9012 3456"
            value={cardForm.cardNumber}
            onChange={(e) => setCardForm({ ...cardForm, cardNumber: e.target.value })}
            maxLength={19}
          />

          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Gecerlilik Tarihi"
              placeholder="MM/YY"
              value={cardForm.expiryDate}
              onChange={(e) => setCardForm({ ...cardForm, expiryDate: e.target.value })}
              maxLength={5}
            />
            <Input
              label="CVV"
              placeholder="123"
              value={cardForm.cvc}
              onChange={(e) => setCardForm({ ...cardForm, cvc: e.target.value })}
              maxLength={4}
              type="password"
            />
          </div>
        </div>

        <div className="flex gap-2 justify-end pt-4 border-t border-border-default dark:border-border-dark">
          <Button variant="ghost" onClick={() => setIsAddingCard(false)}>
            Iptal
          </Button>
          <Button
            variant="primary"
            onClick={handleAddCard}
            isLoading={isLoading}
            disabled={!cardForm.cardNumber || !cardForm.expiryDate || !cardForm.cvc}
          >
            Kart Ekle
          </Button>
        </div>
      </Modal>
    </div>
  );
}

export default function PaymentsPage() {
  const [activeTab, setActiveTab] = useState<TabFilter>("history");

  return (
    <div className="min-h-dvh bg-bg-light dark:bg-bg-dark pb-24">
      {/* Sticky Header */}
      <div className="sticky top-0 z-10 bg-white/80 dark:bg-slate-900/80 backdrop-blur-2xl safe-top border-b border-black/5 dark:border-white/5">
        <div className="px-5 pt-4 pb-3">
          <h1 className="text-[20px] font-bold text-text-primary dark:text-text-dark-primary tracking-tight">
            Odemeler
          </h1>

          {/* Tabs */}
          <div className="flex gap-1.5 mt-3">
            {[
              { id: "history", label: "Gecmis" },
              { id: "cards", label: "Kartlarim" },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as TabFilter)}
                className={cn(
                  "px-4 py-[7px] rounded-full text-[12px] font-medium transition-all active:scale-95",
                  activeTab === tab.id
                    ? "bg-text-primary dark:bg-text-dark-primary text-white dark:text-bg-dark"
                    : "bg-slate-100 dark:bg-slate-800 text-text-secondary dark:text-text-dark-secondary"
                )}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="px-5 py-4">
        {activeTab === "history" && <PaymentHistoryTab />}
        {activeTab === "cards" && <CardsTab />}
      </div>
    </div>
  );
}
