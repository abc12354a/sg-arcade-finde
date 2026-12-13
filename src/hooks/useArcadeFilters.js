import { useCallback, useMemo, useState } from "react";
import { CHAINS } from "../config/constants.js";
import { distanceM } from "../utils/geo.js";

export function useArcadeFilters({ arcades, favorites, userPos, radius }) {
  const [query, setQuery] = useState("");
  const [region, setRegion] = useState("");
  const [planningArea, setPlanningArea] = useState("");
  const [chain, setChain] = useState("");
  const [selectedGames, setSelectedGames] = useState(() => new Set());
  const [favoritesOnly, setFavoritesOnly] = useState(false);

  const chains = useMemo(
    () => CHAINS.filter((c) => arcades.some((a) => a.chain === c)),
    [arcades],
  );

  const onRegionChange = useCallback((value) => {
    setRegion(value);
    setPlanningArea("");
  }, []);

  const toggleGame = useCallback((key) => {
    setSelectedGames((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  }, []);

  const resetFilters = useCallback(() => {
    setQuery("");
    setRegion("");
    setPlanningArea("");
    setChain("");
    setSelectedGames(new Set());
    setFavoritesOnly(false);
  }, []);

  const activeFilterCount =
    (region ? 1 : 0) +
    (planningArea ? 1 : 0) +
    (chain ? 1 : 0) +
    selectedGames.size +
    (favoritesOnly ? 1 : 0);

  const hasAnyFilter = activeFilterCount > 0 || query.trim().length > 0;

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return arcades.filter((a) => {
      if (region && a.region !== region) return false;
      if (planningArea && a.planningArea !== planningArea) return false;
      if (chain && a.chain !== chain) return false;
      for (const g of selectedGames) {
        if (!(a.games?.[g] > 0)) return false;
      }
      if (favoritesOnly && !favorites.includes(a.id)) return false;
      if (q) {
        const haystack = [
          a.name,
          a.branch,
          a.chain,
          a.mrt,
          a.address,
          a.planningArea,
          a.region,
          a.postal,
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [arcades, query, region, planningArea, chain, selectedGames, favoritesOnly, favorites]);

  const results = useMemo(() => {
    let list = filtered.map((a) =>
      userPos ? { arcade: a, distance: distanceM(userPos, a) } : { arcade: a, distance: null },
    );
    if (userPos) {
      if (radius) list = list.filter((r) => r.distance <= radius);
      list.sort((x, y) => x.distance - y.distance);
    }
    return list;
  }, [filtered, userPos, radius]);

  const nearest = useMemo(() => {
    if (!userPos || arcades.length === 0) return null;
    return arcades
      .map((a) => ({ arcade: a, distance: distanceM(userPos, a) }))
      .sort((x, y) => x.distance - y.distance)[0];
  }, [userPos, arcades]);

  return {
    query,
    setQuery,
    region,
    onRegionChange,
    planningArea,
    setPlanningArea,
    chain,
    setChain,
    chains,
    selectedGames,
    toggleGame,
    favoritesOnly,
    setFavoritesOnly,
    resetFilters,
    activeFilterCount,
    hasAnyFilter,
    results,
    nearest,
  };
}
