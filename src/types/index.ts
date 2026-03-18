// ===== OctoPark Type Definitions =====

export type UserRole = "driver" | "operator" | "admin";

export type ParkingLotType = "garage" | "open_lot" | "street" | "underground";

export type Amenity =
  | "ev_charging"
  | "covered"
  | "security"
  | "disabled_access"
  | "valet"
  | "car_wash";

export type ReservationStatus =
  | "pending"
  | "confirmed"
  | "active"
  | "completed"
  | "cancelled"
  | "expired";

export type PaymentStatus = "pending" | "processing" | "completed" | "failed" | "refunded";

export type PaymentProvider = "stripe" | "iyzico";

export type PricingType = "hourly" | "daily" | "flat" | "dynamic";

export type NotificationType =
  | "reservation_reminder"
  | "time_expiring"
  | "payment_success"
  | "new_reservation"
  | "lot_full";

// ===== Database Models =====

export interface Profile {
  id: string;
  email?: string;
  role: UserRole;
  full_name: string;
  phone: string | null;
  avatar_url: string | null;
  preferred_language: string;
  notification_preferences: {
    push: boolean;
    email: boolean;
    sms: boolean;
  };
  created_at: string;
  updated_at: string;
}

export interface OperatingHours {
  [day: string]: {
    open: string;
    close: string;
  };
}

export interface ParkingLot {
  id: string;
  operator_id: string;
  name: string;
  slug: string;
  description: string | null;
  type: ParkingLotType;
  address: string;
  city: string;
  district: string | null;
  latitude: number;
  longitude: number;
  total_spots: number;
  available_spots: number;
  amenities: Amenity[];
  images: string[];
  operating_hours: OperatingHours | null;
  is_active: boolean;
  is_24h: boolean;
  rating: number;
  review_count: number;
  metadata: Record<string, unknown>;
  created_at: string;
  updated_at: string;
}

export interface PricingRule {
  id: string;
  lot_id: string;
  name: string;
  type: PricingType;
  amount: number;
  currency: string;
  min_duration_minutes: number;
  max_duration_minutes: number | null;
  applies_on: {
    days?: number[];
    hours?: { start: string; end: string };
  } | null;
  is_active: boolean;
  priority: number;
  created_at: string;
}

export interface Reservation {
  id: string;
  driver_id: string;
  lot_id: string;
  spot_number: string | null;
  status: ReservationStatus;
  scheduled_start: string;
  scheduled_end: string;
  actual_start: string | null;
  actual_end: string | null;
  pricing_rule_id: string | null;
  estimated_cost: number | null;
  final_cost: number | null;
  vehicle_plate: string | null;
  notes: string | null;
  cancellation_reason: string | null;
  created_at: string;
  updated_at: string;
  // Joined
  parking_lot?: ParkingLot;
  pricing_rule?: PricingRule;
}

export interface Payment {
  id: string;
  reservation_id: string;
  driver_id: string;
  amount: number;
  currency: string;
  status: PaymentStatus;
  provider: PaymentProvider;
  provider_payment_id: string | null;
  provider_data: Record<string, unknown>;
  paid_at: string | null;
  created_at: string;
  // Joined
  reservation?: Reservation;
}

export interface Review {
  id: string;
  reservation_id: string;
  driver_id: string;
  lot_id: string;
  rating: number;
  comment: string | null;
  created_at: string;
  // Joined
  profile?: Profile;
}

export interface Vehicle {
  id: string;
  driver_id: string;
  plate: string;
  brand: string | null;
  model: string | null;
  color: string | null;
  is_default: boolean;
  created_at: string;
}

export interface Favorite {
  id: string;
  driver_id: string;
  lot_id: string;
  created_at: string;
  // Joined
  parking_lot?: ParkingLot;
}

export interface AppNotification {
  id: string;
  user_id: string;
  type: NotificationType;
  title: string;
  body: string;
  data: Record<string, unknown>;
  is_read: boolean;
  created_at: string;
}

// ===== Map Types =====

export interface MapBounds {
  north: number;
  south: number;
  east: number;
  west: number;
}

export interface MapViewState {
  latitude: number;
  longitude: number;
  zoom: number;
  bearing?: number;
  pitch?: number;
}

export interface ParkingMarker {
  id: string;
  latitude: number;
  longitude: number;
  name: string;
  type: ParkingLotType;
  available_spots: number;
  total_spots: number;
  hourly_rate: number;
  rating: number;
  distance?: number;
}

// ===== Filter Types =====

export interface ParkingFilters {
  priceRange: [number, number];
  maxDistance: number;
  types: ParkingLotType[];
  amenities: Amenity[];
  minRating: number;
  availableOnly: boolean;
}

// ===== Booking Types =====

export interface BookingStep {
  id: number;
  title: string;
  description: string;
}

export interface BookingState {
  lotId: string | null;
  startTime: Date | null;
  endTime: Date | null;
  vehicleId: string | null;
  vehiclePlate: string | null;
  pricingRuleId: string | null;
  estimatedCost: number | null;
  paymentMethodId: string | null;
  currentStep: number;
}

// ===== API Response Types =====

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  hasMore: boolean;
}

export interface DashboardStats {
  totalLots: number;
  totalSpots: number;
  occupancyRate: number;
  todayRevenue: number;
  activeReservations: number;
  totalReservations: number;
  revenueChange: number;
  occupancyChange: number;
}

export interface RevenueDataPoint {
  date: string;
  revenue: number;
  reservations: number;
}

export interface OccupancyDataPoint {
  hour: number;
  rate: number;
}
