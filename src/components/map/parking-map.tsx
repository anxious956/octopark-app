"use client";

import { useRef, useEffect, useCallback, useState } from "react";
import { useMapStore } from "@/stores/map-store";
import { MARKER_COLORS } from "@/constants";
import type { ParkingLot } from "@/types";
import { getOccupancyLevel } from "@/lib/utils";
import { Crosshair } from "lucide-react";

// Leaflet types
type LeafletModule = typeof import("leaflet");
type LeafletMap = import("leaflet").Map;
type LeafletMarker = import("leaflet").Marker;

interface ParkingMapProps {
  lots: (ParkingLot & { distance?: number })[];
  onSelectLot: (lot: ParkingLot & { distance?: number }) => void;
  isLoading?: boolean;
}

// Inject Leaflet CSS + custom styles (idempotent — safe across HMR)
const MAP_CSS_ID = "octopark-map-css";
const MAP_LINK_ID = "octopark-leaflet-css";
function injectMapCSS() {
  if (typeof document === "undefined") return;

  // Leaflet core CSS — only add once
  if (!document.getElementById(MAP_LINK_ID)) {
    const leafletCSS = document.createElement("link");
    leafletCSS.id = MAP_LINK_ID;
    leafletCSS.rel = "stylesheet";
    leafletCSS.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";
    leafletCSS.crossOrigin = "";
    document.head.appendChild(leafletCSS);
  }

  // Custom map styles — replace on every call so HMR picks up changes
  document.getElementById(MAP_CSS_ID)?.remove();
  const style = document.createElement("style");
  style.id = MAP_CSS_ID;
  style.textContent = `
    @keyframes user-pulse {
      0%, 100% { transform: translate(-50%, -50%) scale(1); opacity: 0.6; }
      50% { transform: translate(-50%, -50%) scale(1.8); opacity: 0; }
    }
    .user-location-pin, .parking-pin {
      background: none !important;
      border: none !important;
    }
    .parking-tooltip {
      background: white;
      border: none !important;
      border-radius: 8px;
      padding: 4px 10px;
      font-size: 11px;
      font-weight: 600;
      color: #1e293b;
      box-shadow: 0 2px 8px rgba(0,0,0,0.15);
    }
    .parking-tooltip::before {
      border-top-color: white !important;
    }
    .dark .parking-tooltip {
      background: #1e293b;
      color: #e2e8f0;
    }
    .dark .parking-tooltip::before {
      border-top-color: #1e293b !important;
    }
    .leaflet-control-zoom {
      border: none !important;
      border-radius: 12px !important;
      overflow: hidden;
      box-shadow: 0 2px 8px rgba(0,0,0,0.1) !important;
      margin-top: 140px !important;
      margin-right: 12px !important;
    }
    .leaflet-control-zoom a {
      width: 36px !important;
      height: 36px !important;
      line-height: 36px !important;
      font-size: 16px !important;
      color: #475569 !important;
      border-bottom-color: rgba(0,0,0,0.06) !important;
    }
    .leaflet-control-zoom a:hover {
      background: #f1f5f9 !important;
    }
    .dark .leaflet-control-zoom a {
      background: #1e293b !important;
      color: #94a3b8 !important;
      border-bottom-color: rgba(255,255,255,0.06) !important;
    }
    .dark .leaflet-control-zoom a:hover {
      background: #334155 !important;
    }
    .leaflet-control-attribution {
      font-size: 10px !important;
      background: rgba(255,255,255,0.7) !important;
      backdrop-filter: blur(4px);
      border-radius: 6px 0 0 0 !important;
      padding: 2px 6px !important;
    }
    .dark .leaflet-control-attribution {
      background: rgba(15,23,42,0.7) !important;
      color: #64748b !important;
    }
    .dark .leaflet-control-attribution a {
      color: #64748b !important;
    }
    /* Fix grey tiles on mobile */
    .leaflet-container {
      width: 100% !important;
      height: 100% !important;
      z-index: 0 !important;
      isolation: isolate;
    }
    .leaflet-tile-pane {
      will-change: transform;
    }
  `;
  document.head.appendChild(style);
}

export function ParkingMap({ lots, onSelectLot, isLoading }: ParkingMapProps) {
  const mapContainer = useRef<HTMLDivElement>(null);
  const mapRef = useRef<LeafletMap | null>(null);
  const markersRef = useRef<LeafletMarker[]>([]);
  const userMarkerRef = useRef<LeafletMarker | null>(null);
  const leafletRef = useRef<LeafletModule | null>(null);
  const tileLayerRef = useRef<import("leaflet").TileLayer | null>(null);
  const [ready, setReady] = useState(false);
  const prevViewRef = useRef<{ latitude: number; longitude: number; zoom: number } | null>(null);

  const viewState = useMapStore((s) => s.viewState);
  const setViewState = useMapStore((s) => s.setViewState);
  const userLocation = useMapStore((s) => s.userLocation);
  const isDarkMapMode = useMapStore((s) => s.isDarkMapMode);
  const selectedLot = useMapStore((s) => s.selectedLot);

  const LIGHT_TILES = "https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png";
  const DARK_TILES = "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png";
  const ATTRIBUTION = '&copy; <a href="https://www.openstreetmap.org/copyright">OSM</a> &copy; <a href="https://carto.com/">CARTO</a>';

  // Load Leaflet dynamically
  useEffect(() => {
    let cancelled = false;
    injectMapCSS();

    async function loadLeaflet() {
      const L = await import("leaflet");
      if (cancelled) return;

      leafletRef.current = L;

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      delete (L.Icon.Default.prototype as any)._getIconUrl;
      L.Icon.Default.mergeOptions({
        iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
        iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
        shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
      });

      // Small delay to let CSS load
      await new Promise((r) => setTimeout(r, 100));
      if (cancelled) return;

      setReady(true);
    }

    loadLeaflet();
    return () => { cancelled = true; };
  }, []);

  // Initialize map
  useEffect(() => {
    if (!ready || !mapContainer.current || mapRef.current || !leafletRef.current) return;

    const L = leafletRef.current;
    const container = mapContainer.current;

    const map = L.map(container, {
      center: [viewState.latitude, viewState.longitude],
      zoom: viewState.zoom,
      zoomControl: false,
      attributionControl: true,
    });

    const tileLayer = L.tileLayer(isDarkMapMode ? DARK_TILES : LIGHT_TILES, {
      attribution: ATTRIBUTION,
      maxZoom: 19,
    }).addTo(map);
    tileLayerRef.current = tileLayer;

    L.control.zoom({ position: "topright" }).addTo(map);

    map.on("moveend", () => {
      const center = map.getCenter();
      setViewState({
        latitude: center.lat,
        longitude: center.lng,
        zoom: map.getZoom(),
      });
    });

    mapRef.current = map;

    // Force leaflet container to create stacking context so overlays render on top
    container.style.zIndex = "0";
    container.style.isolation = "isolate";

    // Multiple invalidateSize calls to handle late layout changes
    const timers = [100, 300, 600, 1000].map((ms) =>
      setTimeout(() => map.invalidateSize(), ms)
    );

    // Also resize on window resize
    const handleResize = () => map.invalidateSize();
    window.addEventListener("resize", handleResize);

    return () => {
      timers.forEach(clearTimeout);
      window.removeEventListener("resize", handleResize);
      map.remove();
      mapRef.current = null;
      tileLayerRef.current = null;
    };
  }, [ready]);

  // Fly to new view state when district changes
  useEffect(() => {
    if (!mapRef.current || !ready) return;

    const prev = prevViewRef.current;
    const changed = !prev ||
      Math.abs(prev.latitude - viewState.latitude) > 0.001 ||
      Math.abs(prev.longitude - viewState.longitude) > 0.001 ||
      Math.abs(prev.zoom - viewState.zoom) > 0.5;

    if (changed) {
      const map = mapRef.current;
      const currentCenter = map.getCenter();
      const dist = Math.abs(currentCenter.lat - viewState.latitude) + Math.abs(currentCenter.lng - viewState.longitude);

      if (dist > 0.005) {
        map.flyTo([viewState.latitude, viewState.longitude], viewState.zoom, { duration: 1.0 });
      }
    }

    prevViewRef.current = { ...viewState };
  }, [viewState.latitude, viewState.longitude, viewState.zoom, ready]);

  // Update tile layer when dark mode changes
  useEffect(() => {
    if (!mapRef.current || !leafletRef.current) return;

    const L = leafletRef.current;
    const map = mapRef.current;

    if (tileLayerRef.current) {
      map.removeLayer(tileLayerRef.current);
    }

    const newLayer = L.tileLayer(isDarkMapMode ? DARK_TILES : LIGHT_TILES, {
      attribution: ATTRIBUTION,
      maxZoom: 19,
    }).addTo(map);
    tileLayerRef.current = newLayer;
  }, [isDarkMapMode]);

  // User location marker
  useEffect(() => {
    if (!mapRef.current || !userLocation || !leafletRef.current) return;

    const L = leafletRef.current;

    const pulseIcon = L.divIcon({
      className: "user-location-pin",
      html: `
        <div style="position:relative;width:20px;height:20px;">
          <div style="position:absolute;inset:0;border-radius:50%;background:#0066FF;border:3px solid white;box-shadow:0 0 0 4px rgba(0,102,255,0.2),0 2px 8px rgba(0,0,0,0.3);z-index:2;"></div>
          <div style="position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);width:40px;height:40px;border-radius:50%;background:rgba(0,102,255,0.12);animation:user-pulse 2s ease-in-out infinite;z-index:1;"></div>
        </div>
      `,
      iconSize: [20, 20],
      iconAnchor: [10, 10],
    });

    if (userMarkerRef.current) {
      userMarkerRef.current.setLatLng([userLocation.latitude, userLocation.longitude]);
    } else {
      userMarkerRef.current = L.marker(
        [userLocation.latitude, userLocation.longitude],
        { icon: pulseIcon, zIndexOffset: 1000 },
      ).addTo(mapRef.current);
    }
  }, [userLocation, ready]);

  // Parking lot markers
  useEffect(() => {
    if (!mapRef.current || !leafletRef.current) return;

    const L = leafletRef.current;
    const map = mapRef.current;

    markersRef.current.forEach((m) => m.remove());
    markersRef.current = [];

    lots.forEach((lot) => {
      const level = getOccupancyLevel(lot.available_spots, lot.total_spots);
      const color = MARKER_COLORS[level];
      const isSelected = selectedLot?.id === lot.id;
      const size = isSelected ? 42 : 34;

      const icon = L.divIcon({
        className: "parking-pin",
        html: `
          <div style="position:relative;display:flex;align-items:center;justify-content:center;width:${size}px;height:${size}px;border-radius:12px;background:${color};box-shadow:0 3px 10px ${color}55${isSelected ? ",0 0 0 3px white" : ""};transition:all 0.2s ease;transform:${isSelected ? "scale(1.1)" : "scale(1)"};cursor:pointer;">
            <span style="color:white;font-size:${isSelected ? "14px" : "12px"};font-weight:700;font-family:'JetBrains Mono',monospace;line-height:1;">${lot.available_spots}</span>
            <div style="position:absolute;bottom:-6px;left:50%;transform:translateX(-50%);width:0;height:0;border-left:6px solid transparent;border-right:6px solid transparent;border-top:6px solid ${color};"></div>
          </div>
        `,
        iconSize: [size, size + 6],
        iconAnchor: [size / 2, size + 6],
      });

      const marker = L.marker([lot.latitude, lot.longitude], { icon })
        .on("click", () => {
          onSelectLot(lot);
          map.flyTo([lot.latitude, lot.longitude], Math.max(map.getZoom(), 15), { duration: 0.5 });
        })
        .addTo(map);

      marker.bindTooltip(lot.name, {
        direction: "top",
        offset: [0, -(size + 8)],
        className: "parking-tooltip",
      });

      markersRef.current.push(marker);
    });
  }, [lots, selectedLot?.id, onSelectLot, ready]);

  const flyToUser = useCallback(() => {
    if (!mapRef.current || !userLocation) return;
    mapRef.current.flyTo([userLocation.latitude, userLocation.longitude], 15, { duration: 0.8 });
  }, [userLocation]);

  return (
    <div className="absolute inset-0" style={{ zIndex: 0, isolation: "isolate" }}>
      <div
        ref={mapContainer}
        className="absolute inset-0"
      />

      {/* Locate me button */}
      {userLocation && (
        <button
          onClick={flyToUser}
          className="absolute right-4 z-[1000] w-10 h-10 rounded-xl bg-white dark:bg-slate-800 shadow-lg flex items-center justify-center active:scale-95 transition-all border border-border-light dark:border-border-dark"
          style={{ bottom: "calc(50% + 20px)" }}
          aria-label="Konumuma git"
        >
          <Crosshair className="w-[18px] h-[18px] text-primary" />
        </button>
      )}

      {/* Loading overlay */}
      {!ready && (
        <div className="absolute inset-0 z-[1000] flex items-center justify-center bg-bg-light dark:bg-bg-dark">
          <div className="flex flex-col items-center gap-3">
            <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
            <span className="text-sm text-text-secondary dark:text-text-dark-secondary">
              Harita yukleniyor...
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
