import { create } from "zustand";
import type { BookingState, ParkingLot, PricingRule, Vehicle } from "@/types";

interface BookingStoreState extends BookingState {
  parkingLot: ParkingLot | null;
  pricingRule: PricingRule | null;
  vehicle: Vehicle | null;

  setParkingLot: (lot: ParkingLot) => void;
  setDateRange: (start: Date, end: Date) => void;
  setVehicle: (vehicle: Vehicle | null, plate?: string) => void;
  setPricingRule: (rule: PricingRule) => void;
  setEstimatedCost: (cost: number) => void;
  setPaymentMethod: (id: string) => void;
  setStep: (step: number) => void;
  nextStep: () => void;
  prevStep: () => void;
  reset: () => void;
}

const initialState: BookingState = {
  lotId: null,
  startTime: null,
  endTime: null,
  vehicleId: null,
  vehiclePlate: null,
  pricingRuleId: null,
  estimatedCost: null,
  paymentMethodId: null,
  currentStep: 0,
};

export const useBookingStore = create<BookingStoreState>()((set, get) => ({
  ...initialState,
  parkingLot: null,
  pricingRule: null,
  vehicle: null,

  setParkingLot: (lot) =>
    set({
      parkingLot: lot,
      lotId: lot.id,
    }),

  setDateRange: (startTime, endTime) => set({ startTime, endTime }),

  setVehicle: (vehicle, plate) =>
    set({
      vehicle,
      vehicleId: vehicle?.id ?? null,
      vehiclePlate: plate ?? vehicle?.plate ?? null,
    }),

  setPricingRule: (rule) =>
    set({
      pricingRule: rule,
      pricingRuleId: rule.id,
    }),

  setEstimatedCost: (estimatedCost) => set({ estimatedCost }),

  setPaymentMethod: (paymentMethodId) => set({ paymentMethodId }),

  setStep: (currentStep) => set({ currentStep }),

  nextStep: () => set((state) => ({ currentStep: Math.min(state.currentStep + 1, 3) })),

  prevStep: () => set((state) => ({ currentStep: Math.max(state.currentStep - 1, 0) })),

  reset: () =>
    set({
      ...initialState,
      parkingLot: null,
      pricingRule: null,
      vehicle: null,
    }),
}));
