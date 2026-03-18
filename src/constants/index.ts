import type { Amenity, ParkingLotType, BookingStep } from "@/types";

// ===== Brand =====

export const APP_NAME = "OctoPark";
export const APP_DESCRIPTION = "Akilli sehir park yonetim platformu";
export const APP_URL = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

// ===== Colors =====

export const COLORS = {
  primary: "#0066FF",
  primaryHover: "#0052CC",
  secondary: "#10B981",
  danger: "#EF4444",
  amber: "#F59E0B",
  bgDark: "#0F172A",
  bgLight: "#F8FAFC",
} as const;

// ===== Map =====

export const DEFAULT_MAP_CENTER = {
  latitude: 41.0082,
  longitude: 28.9784,
  zoom: 13,
} as const;

export const MAP_STYLE_LIGHT = "mapbox://styles/mapbox/light-v11";
export const MAP_STYLE_DARK = "mapbox://styles/mapbox/dark-v11";

export const MARKER_COLORS = {
  available: "#10B981",
  limited: "#F59E0B",
  full: "#EF4444",
} as const;

export const AVAILABILITY_THRESHOLD = {
  limited: 0.2, // %20'den az yer kaldiysa amber
  full: 0, // 0 yer kaldiysa kirmizi
} as const;

// ===== Parking =====

export const PARKING_LOT_TYPES: Record<ParkingLotType, string> = {
  garage: "Kapali Garaj",
  open_lot: "Acik Otopark",
  street: "Yol Kenari",
  underground: "Yeralti Otopark",
} as const;

export const AMENITY_LABELS: Record<Amenity, string> = {
  ev_charging: "EV Sarj",
  covered: "Kapali Alan",
  security: "Guvenlik",
  disabled_access: "Engelli Erisimi",
  valet: "Vale",
  car_wash: "Araba Yikama",
} as const;

export const AMENITY_ICONS: Record<Amenity, string> = {
  ev_charging: "Zap",
  covered: "Home",
  security: "Shield",
  disabled_access: "Accessibility",
  valet: "Car",
  car_wash: "Droplets",
} as const;

// ===== Booking =====

export const BOOKING_STEPS: BookingStep[] = [
  { id: 0, title: "Tarih & Saat", description: "Park suresi secin" },
  { id: 1, title: "Arac", description: "Aracinizi secin" },
  { id: 2, title: "Ozet", description: "Fiyat ve detaylar" },
  { id: 3, title: "Odeme", description: "Odeme yontemi secin" },
] as const;

export const MIN_BOOKING_DURATION_MINUTES = 30;
export const MAX_BOOKING_DURATION_HOURS = 24;
export const BOOKING_ADVANCE_LIMIT_DAYS = 7;

// ===== Istanbul Districts =====

export interface IstanbulDistrict {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  zoom: number;
  lotCount?: number;
}

export const ISTANBUL_DISTRICTS: IstanbulDistrict[] = [
  { id: "all", name: "Tumu", latitude: 41.0082, longitude: 28.9784, zoom: 12 },
  { id: "kadikoy", name: "Kadikoy", latitude: 40.9927, longitude: 29.0250, zoom: 14 },
  { id: "besiktas", name: "Besiktas", latitude: 41.0425, longitude: 29.0050, zoom: 14 },
  { id: "sisli", name: "Sisli", latitude: 41.0600, longitude: 28.9920, zoom: 13 },
  { id: "fatih", name: "Fatih", latitude: 41.0100, longitude: 28.9700, zoom: 14 },
  { id: "uskudar", name: "Uskudar", latitude: 41.0270, longitude: 29.0200, zoom: 14 },
  { id: "beyoglu", name: "Beyoglu", latitude: 41.0320, longitude: 28.9790, zoom: 14 },
  { id: "atasehir", name: "Atasehir", latitude: 40.9900, longitude: 29.1200, zoom: 14 },
  { id: "bakirkoy", name: "Bakirkoy", latitude: 40.9810, longitude: 28.8700, zoom: 14 },
] as const;

// ===== Notifications =====

export const NOTIFICATION_TITLES = {
  reservation_reminder: "Rezervasyon Hatirlatma",
  time_expiring: "Sure Dolmak Uzere",
  payment_success: "Odeme Basarili",
  new_reservation: "Yeni Rezervasyon",
  lot_full: "Otopark Doldu",
} as const;

// ===== Pagination =====

export const DEFAULT_PAGE_SIZE = 20;

// ===== Currency =====

export const DEFAULT_CURRENCY = "TRY";
export const CURRENCY_SYMBOL = "\u20BA"; // ₺

// ===== Validation =====

export const PLATE_REGEX = /^[0-9]{2}\s?[A-Z]{1,3}\s?[0-9]{1,4}$/;
export const PHONE_REGEX = /^(\+90|0)?[0-9]{10}$/;
