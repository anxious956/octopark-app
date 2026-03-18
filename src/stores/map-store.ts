import { create } from "zustand";
import type { MapViewState, ParkingFilters, ParkingLot } from "@/types";
import { DEFAULT_MAP_CENTER } from "@/constants";

interface MapState {
  viewState: MapViewState;
  userLocation: { latitude: number; longitude: number } | null;
  selectedLot: ParkingLot | null;
  selectedDistrict: string;
  isBottomSheetOpen: boolean;
  isFilterOpen: boolean;
  isDarkMapMode: boolean;
  searchQuery: string;
  filters: ParkingFilters;

  setViewState: (viewState: MapViewState) => void;
  setUserLocation: (location: { latitude: number; longitude: number } | null) => void;
  setSelectedLot: (lot: ParkingLot | null) => void;
  setSelectedDistrict: (district: string) => void;
  setBottomSheetOpen: (open: boolean) => void;
  setFilterOpen: (open: boolean) => void;
  setDarkMapMode: (dark: boolean) => void;
  setSearchQuery: (query: string) => void;
  setFilters: (filters: Partial<ParkingFilters>) => void;
  resetFilters: () => void;
}

const defaultFilters: ParkingFilters = {
  priceRange: [0, 200],
  maxDistance: 5,
  types: [],
  amenities: [],
  minRating: 0,
  availableOnly: true,
};

export const useMapStore = create<MapState>()((set) => ({
  viewState: {
    latitude: DEFAULT_MAP_CENTER.latitude,
    longitude: DEFAULT_MAP_CENTER.longitude,
    zoom: DEFAULT_MAP_CENTER.zoom,
  },
  userLocation: null,
  selectedLot: null,
  selectedDistrict: "all",
  isBottomSheetOpen: false,
  isFilterOpen: false,
  isDarkMapMode: false,
  searchQuery: "",
  filters: { ...defaultFilters },

  setViewState: (viewState) => set({ viewState }),
  setUserLocation: (userLocation) => set({ userLocation }),
  setSelectedLot: (selectedLot) =>
    set({ selectedLot, isBottomSheetOpen: !!selectedLot }),
  setSelectedDistrict: (selectedDistrict) => set({ selectedDistrict }),
  setBottomSheetOpen: (isBottomSheetOpen) =>
    set((state) => ({
      isBottomSheetOpen,
      selectedLot: isBottomSheetOpen ? state.selectedLot : null,
    })),
  setFilterOpen: (isFilterOpen) => set({ isFilterOpen }),
  setDarkMapMode: (isDarkMapMode) => set({ isDarkMapMode }),
  setSearchQuery: (searchQuery) => set({ searchQuery }),
  setFilters: (filters) =>
    set((state) => ({ filters: { ...state.filters, ...filters } })),
  resetFilters: () => set({ filters: { ...defaultFilters } }),
}));
