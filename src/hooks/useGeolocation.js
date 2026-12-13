import { useCallback, useState } from "react";

export function useGeolocation() {
  const [userPos, setUserPos] = useState(null);
  const [locating, setLocating] = useState(false);
  const [geoError, setGeoError] = useState(null);
  const [radius, setRadius] = useState(null);

  const locate = useCallback(() => {
    if (!navigator.geolocation) {
      setGeoError("Geolocation is not supported by this browser.");
      return;
    }
    setLocating(true);
    setGeoError(null);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setUserPos({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setLocating(false);
      },
      (err) => {
        setGeoError(
          err.code === err.PERMISSION_DENIED
            ? "Location permission denied — allow location access or continue browsing without it."
            : `Could not get your location (${err.message}).`,
        );
        setLocating(false);
      },
      { enableHighAccuracy: true, timeout: 10000 },
    );
  }, []);

  const clear = useCallback(() => {
    setUserPos(null);
    setRadius(null);
    setGeoError(null);
  }, []);

  return {
    userPos,
    locating,
    geoError,
    radius,
    setRadius,
    locate,
    clear,
  };
}
