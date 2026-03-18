"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, X, MapPin, Clock, Loader2 } from "lucide-react";
import { cn, debounce } from "@/lib/utils";
import { useMapStore } from "@/stores/map-store";

interface SearchResult {
  id: string;
  name: string;
  address: string;
  latitude: number;
  longitude: number;
}

export function SearchBar() {
  const [isFocused, setIsFocused] = useState(false);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [recentSearches] = useState<SearchResult[]>([
    {
      id: "r1",
      name: "Taksim Meydani",
      address: "Beyoglu, Istanbul",
      latitude: 41.0370,
      longitude: 28.9850,
    },
    {
      id: "r2",
      name: "Kadikoy Iskele",
      address: "Kadikoy, Istanbul",
      latitude: 40.9923,
      longitude: 29.0237,
    },
    {
      id: "r3",
      name: "Besiktas",
      address: "Besiktas, Istanbul",
      latitude: 41.0422,
      longitude: 29.0068,
    },
  ]);

  const inputRef = useRef<HTMLInputElement>(null);
  const setViewState = useMapStore((s) => s.setViewState);
  const setSearchQuery = useMapStore((s) => s.setSearchQuery);

  // Geocoding search using Mapbox
  const searchPlaces = useCallback(
    debounce(async (q: string) => {
      if (!q || q.length < 2) {
        setResults([]);
        setIsSearching(false);
        return;
      }

      setIsSearching(true);
      try {
        const token = process.env.NEXT_PUBLIC_MAPBOX_TOKEN;
        const hasValidToken = token && !token.includes("placeholder");

        if (!hasValidToken) {
          // Fallback mock results when no valid token
          const mockLocations = [
            { id: "m1", name: "Taksim Meydani", address: "Beyoglu, Istanbul", latitude: 41.0370, longitude: 28.9850 },
            { id: "m2", name: "Kadikoy Iskele", address: "Kadikoy, Istanbul", latitude: 40.9923, longitude: 29.0237 },
            { id: "m3", name: "Besiktas", address: "Besiktas, Istanbul", latitude: 41.0422, longitude: 29.0068 },
            { id: "m4", name: "Uskudar Meydani", address: "Uskudar, Istanbul", latitude: 41.0255, longitude: 29.0153 },
            { id: "m5", name: "Levent Metro", address: "Levent, Istanbul", latitude: 41.0793, longitude: 29.0113 },
          ];
          const lq = q.toLowerCase();
          const filtered = mockLocations.filter(
            (l) => l.name.toLowerCase().includes(lq) || l.address.toLowerCase().includes(lq)
          );
          setResults(filtered.length > 0 ? filtered : [
            { id: "search1", name: q, address: "Istanbul, Turkiye", latitude: 41.0082 + Math.random() * 0.02, longitude: 28.9784 + Math.random() * 0.02 },
          ]);
          setIsSearching(false);
          return;
        }

        const res = await fetch(
          `https://api.mapbox.com/geocoding/v5/mapbox.places/${encodeURIComponent(
            q
          )}.json?access_token=${token}&country=TR&language=tr&limit=5&types=place,locality,neighborhood,address,poi`
        );
        if (!res.ok) {
          setResults([]);
          setIsSearching(false);
          return;
        }
        const data = await res.json();

        if (data.features) {
          setResults(
            data.features.map((f: { id: string; text: string; place_name: string; center: number[] }) => ({
              id: f.id,
              name: f.text,
              address: f.place_name,
              latitude: f.center[1],
              longitude: f.center[0],
            }))
          );
        }
      } catch {
        setResults([]);
      } finally {
        setIsSearching(false);
      }
    }, 400),
    []
  );

  const handleSelect = useCallback(
    (result: SearchResult) => {
      setViewState({
        latitude: result.latitude,
        longitude: result.longitude,
        zoom: 15,
      });
      setSearchQuery(result.name);
      setQuery(result.name);
      setIsFocused(false);
      inputRef.current?.blur();
    },
    [setViewState, setSearchQuery]
  );

  const handleClear = useCallback(() => {
    setQuery("");
    setResults([]);
    setSearchQuery("");
    inputRef.current?.focus();
  }, [setSearchQuery]);

  return (
    <div className="relative w-full">
      {/* Input */}
      <div
        className={cn(
          "relative flex items-center h-12 rounded-2xl bg-white dark:bg-surface-dark border transition-all duration-200",
          isFocused
            ? "border-primary shadow-lg shadow-primary/10 ring-2 ring-primary/15"
            : "border-border-default dark:border-border-dark shadow-md"
        )}
      >
        <Search
          className={cn(
            "w-4.5 h-4.5 ml-4 flex-shrink-0 transition-colors",
            isFocused ? "text-primary" : "text-text-tertiary"
          )}
        />
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            searchPlaces(e.target.value);
          }}
          onFocus={() => setIsFocused(true)}
          onBlur={() => {
            setTimeout(() => setIsFocused(false), 200);
          }}
          placeholder="Adres, bina veya bolge ara..."
          className="flex-1 bg-transparent text-sm px-3 py-2 outline-none text-text-primary dark:text-text-dark-primary placeholder:text-text-tertiary"
          autoComplete="off"
        />
        {isSearching && (
          <Loader2 className="w-4 h-4 mr-3 text-text-tertiary animate-spin" />
        )}
        {query && !isSearching && (
          <button
            onClick={handleClear}
            className="mr-3 w-6 h-6 rounded-full bg-slate-100 dark:bg-slate-700 flex items-center justify-center hover:bg-slate-200 dark:hover:bg-slate-600 transition-colors"
            aria-label="Temizle"
          >
            <X className="w-3 h-3 text-text-secondary" />
          </button>
        )}
      </div>

      {/* Dropdown */}
      <AnimatePresence>
        {isFocused && (
          <motion.div
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.15 }}
            className="absolute top-full left-0 right-0 mt-2 bg-white dark:bg-surface-dark rounded-2xl border border-border-default dark:border-border-dark shadow-xl overflow-hidden z-50"
          >
            {results.length > 0 ? (
              <div className="py-1.5 max-h-[280px] overflow-y-auto">
                {results.map((result) => (
                  <button
                    key={result.id}
                    onClick={() => handleSelect(result)}
                    className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors text-left"
                  >
                    <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                      <MapPin className="w-4 h-4 text-primary" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-text-primary dark:text-text-dark-primary truncate">
                        {result.name}
                      </p>
                      <p className="text-xs text-text-tertiary truncate">
                        {result.address}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            ) : query.length === 0 && recentSearches.length > 0 ? (
              <div className="py-2">
                <p className="px-4 py-1.5 text-xs font-medium text-text-tertiary uppercase tracking-wider">
                  Son Aramalar
                </p>
                {recentSearches.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => handleSelect(item)}
                    className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors text-left"
                  >
                    <div className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-800 flex items-center justify-center flex-shrink-0">
                      <Clock className="w-4 h-4 text-text-tertiary" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-text-primary dark:text-text-dark-primary">
                        {item.name}
                      </p>
                      <p className="text-xs text-text-tertiary">{item.address}</p>
                    </div>
                  </button>
                ))}
              </div>
            ) : query.length >= 2 && !isSearching ? (
              <div className="py-6 text-center">
                <p className="text-sm text-text-tertiary">Sonuc bulunamadi</p>
              </div>
            ) : null}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
