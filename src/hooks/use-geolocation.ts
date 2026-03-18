"use client";

import { useState, useEffect, useCallback } from "react";

interface GeolocationState {
  latitude: number | null;
  longitude: number | null;
  accuracy: number | null;
  error: string | null;
  isLoading: boolean;
}

export function useGeolocation(autoStart = true) {
  const [state, setState] = useState<GeolocationState>({
    latitude: null,
    longitude: null,
    accuracy: null,
    error: null,
    isLoading: autoStart,
  });

  const requestLocation = useCallback(() => {
    if (!navigator.geolocation) {
      setState((prev) => ({
        ...prev,
        error: "Tarayiciniz konum desteklemiyor",
        isLoading: false,
      }));
      return;
    }

    setState((prev) => ({ ...prev, isLoading: true, error: null }));

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setState({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          accuracy: position.coords.accuracy,
          error: null,
          isLoading: false,
        });
      },
      (error) => {
        let message = "Konum alinamadi";
        switch (error.code) {
          case error.PERMISSION_DENIED:
            message = "Konum izni reddedildi";
            break;
          case error.POSITION_UNAVAILABLE:
            message = "Konum bilgisi mevcut degil";
            break;
          case error.TIMEOUT:
            message = "Konum istegi zaman asimina ugradi";
            break;
        }
        setState((prev) => ({ ...prev, error: message, isLoading: false }));
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 60000,
      }
    );
  }, []);

  useEffect(() => {
    if (autoStart) {
      requestLocation();
    }
  }, [autoStart, requestLocation]);

  return { ...state, requestLocation };
}
