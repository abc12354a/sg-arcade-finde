import { useMemo } from "react";
import { GAMES, REGIONS } from "../../config/constants.js";
import { IconClose, IconLocate, IconSearch, IconSliders } from "../ui/Icons.jsx";

export default function FilterBar({
  arcades,
  query,
  onQueryChange,
  region,
  planningArea,
  chain,
  chains,
  selectedGames,
  onRegionChange,
  onPlanningAreaChange,
  onChainChange,
  onToggleGame,
  onReset,
  open,
  onToggle,
  activeCount,
  hasAnyFilter,
  userPos,
  locating,
  onLocate,
}) {
  const areaOptions = useMemo(
    () =>
      [
        ...new Set(
          arcades
            .filter((a) => !region || a.region === region)
            .map((a) => a.planningArea),
        ),
      ].sort(),
    [arcades, region],
  );

  const gameCounts = useMemo(() => {
    const counts = {};
    for (const g of GAMES) {
      counts[g.key] = arcades.filter((a) => a.games?.[g.key] > 0).length;
    }
    return counts;
  }, [arcades]);

  return (
    <div className="filter-bar-inner">
      <div className="search-locate-row">
        <div className="search-box">
          <span className="search-box-icon">
            <IconSearch size={15} />
          </span>
          <input
            type="search"
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
            placeholder="Search branch, MRT, area…"
            aria-label="Search arcades"
          />
          {query && (
            <button
              type="button"
              className="search-clear-btn"
              onClick={() => onQueryChange("")}
              aria-label="Clear search"
            >
              <IconClose size={13} />
            </button>
          )}
        </div>

        <button
          type="button"
          className={`locate-pill ${userPos ? "located" : ""}`}
          onClick={onLocate}
          disabled={locating}
          title="Find arcades near my current location"
        >
          <IconLocate size={15} />
          <span>{locating ? "Locating…" : userPos ? "Located" : "Near me"}</span>
        </button>

        <button
          type="button"
          className={`filter-drawer-btn ${open ? "open" : ""}`}
          onClick={onToggle}
          aria-expanded={open}
          title="Toggle filters"
        >
          <IconSliders size={15} />
          {activeCount > 0 && <span className="count-pill tabular">{activeCount}</span>}
        </button>
      </div>

      <div className={`filter-panel ${open ? "" : "collapsed"}`}>
        <div className="filter-select-grid">
          <label className="filter-select-wrap">
            <span>Region</span>
            <select value={region} onChange={(e) => onRegionChange(e.target.value)}>
              <option value="">All regions</option>
              {REGIONS.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </label>

          <label className="filter-select-wrap">
            <span>Area</span>
            <select value={planningArea} onChange={(e) => onPlanningAreaChange(e.target.value)}>
              <option value="">All areas</option>
              {areaOptions.map((a) => (
                <option key={a} value={a}>
                  {a}
                </option>
              ))}
            </select>
          </label>

          <label className="filter-select-wrap">
            <span>Chain</span>
            <select value={chain} onChange={(e) => onChainChange(e.target.value)}>
              <option value="">All chains</option>
              {chains.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="game-filter-header">
          <span className="game-filter-label">Games</span>
          {hasAnyFilter && (
            <button type="button" className="filter-reset-link" onClick={onReset}>
              Reset all
            </button>
          )}
        </div>

        <div className="game-chips">
          {GAMES.map((g) => {
            const active = selectedGames.has(g.key);
            const count = gameCounts[g.key] ?? 0;
            return (
              <button
                key={g.key}
                type="button"
                className={`game-chip ${active ? "active" : ""} ${count === 0 ? "empty" : ""}`}
                onClick={() => onToggleGame(g.key)}
                aria-pressed={active}
                title={`${count} arcade${count === 1 ? "" : "s"} have ${g.label}`}
              >
                {g.label}
                <em>{count}</em>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
