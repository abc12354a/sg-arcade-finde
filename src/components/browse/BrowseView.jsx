import { useEffect, useRef, useState } from "react";
import FilterBar from "./FilterBar.jsx";
import NearMeBar from "./NearMeBar.jsx";
import ArcadeCard from "./ArcadeCard.jsx";
import MapView from "./MapView.jsx";
import { IconList, IconMap, IconSearch } from "../ui/Icons.jsx";

function useIsDesktop() {
  const [desktop, setDesktop] = useState(() =>
    typeof matchMedia !== "undefined" ? matchMedia("(min-width: 960px)").matches : true,
  );
  useEffect(() => {
    if (typeof matchMedia === "undefined") return undefined;
    const mq = matchMedia("(min-width: 960px)");
    const onChange = (e) => setDesktop(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);
  return desktop;
}

export default function BrowseView({
  arcades,
  filters,
  geo,
  favorites,
  verified,
  onToggleFavorite,
  onOpenStatus,
  theme,
}) {
  const isDesktop = useIsDesktop();
  const [mobilePane, setMobilePane] = useState("list");
  const [filtersOpen, setFiltersOpen] = useState(() =>
    typeof matchMedia !== "undefined" ? matchMedia("(min-width: 960px)").matches : true,
  );
  const [selected, setSelected] = useState(null);
  const listRef = useRef(null);

  useEffect(() => {
    if (!selected || !listRef.current) return;
    const el = listRef.current.querySelector(`[data-arcade="${CSS.escape(selected)}"]`);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [selected]);

  const selectedArcade =
    filters.results.find((r) => r.arcade.name === selected)?.arcade ??
    arcades.find((a) => a.name === selected);

  const focusTarget = selectedArcade
    ? { lat: selectedArcade.lat, lng: selectedArcade.lng }
    : geo.userPos;

  const mapActive = isDesktop || mobilePane === "map";

  return (
    <div className="browse-workspace">
      <aside className="browse-sidebar">
        <div className="browse-controls">
          <FilterBar
            arcades={arcades}
            query={filters.query}
            onQueryChange={filters.setQuery}
            region={filters.region}
            planningArea={filters.planningArea}
            chain={filters.chain}
            chains={filters.chains}
            selectedGames={filters.selectedGames}
            onRegionChange={filters.onRegionChange}
            onPlanningAreaChange={filters.setPlanningArea}
            onChainChange={filters.setChain}
            onToggleGame={filters.toggleGame}
            onReset={filters.resetFilters}
            open={filtersOpen}
            onToggle={() => setFiltersOpen((o) => !o)}
            activeCount={filters.activeFilterCount}
            hasAnyFilter={filters.hasAnyFilter}
            userPos={geo.userPos}
            locating={geo.locating}
            onLocate={geo.locate}
          />

          <NearMeBar
            userPos={geo.userPos}
            geoError={geo.geoError}
            nearest={filters.nearest}
            radius={geo.radius}
            onRadiusChange={geo.setRadius}
            onSelectArcade={(name) => setSelected(name)}
            onClear={geo.clear}
          />
        </div>

        <div className="pane-switch-wrap">
          <div className="pane-switch" role="tablist" aria-label="List or map">
            <button
              type="button"
              role="tab"
              aria-selected={mobilePane === "list"}
              className={mobilePane === "list" ? "active" : ""}
              onClick={() => setMobilePane("list")}
            >
              <IconList size={15} />
              List ({filters.results.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mobilePane === "map"}
              className={mobilePane === "map" ? "active" : ""}
              onClick={() => setMobilePane("map")}
            >
              <IconMap size={15} />
              Map
            </button>
          </div>
        </div>

        <section
          className={`arcade-feed ${!isDesktop && mobilePane === "map" ? "pane-hidden" : ""}`}
          ref={listRef}
          aria-label="Arcade list"
        >
          <div className="feed-meta-bar">
            <span className="tabular">
              {filters.results.length} arcade{filters.results.length === 1 ? "" : "s"}
              {geo.radius && geo.userPos ? ` within ${geo.radius / 1000} km` : ""}
              {filters.hasAnyFilter ? " · filtered" : ""}
            </span>
            {geo.userPos && <span>Sorted by distance</span>}
          </div>

          {filters.results.length === 0 ? (
            <div className="empty-state">
              <span className="empty-state-icon">
                <IconSearch size={20} />
              </span>
              <h3>No matching arcades</h3>
              <p>Try widening your filters, radius, or clearing the search query.</p>
              {filters.hasAnyFilter && (
                <button type="button" className="btn btn-sm" onClick={filters.resetFilters}>
                  Reset filters
                </button>
              )}
            </div>
          ) : (
            filters.results.map(({ arcade, distance }) => (
              <ArcadeCard
                key={arcade.id ?? arcade.name}
                arcade={arcade}
                distance={distance}
                selected={selected === arcade.name}
                onSelect={() => setSelected(arcade.name)}
                isFavorite={favorites.includes(arcade.id)}
                onToggleFavorite={verified ? () => onToggleFavorite(arcade.id) : null}
                onOpenStatus={() => onOpenStatus(arcade.id)}
              />
            ))
          )}
        </section>
      </aside>

      <section
        className={`browse-map-pane ${!isDesktop && mobilePane === "list" ? "pane-hidden" : ""}`}
        aria-label="Singapore arcade map"
      >
        <MapView
          arcades={filters.results.map((r) => r.arcade)}
          chains={filters.chains}
          userPos={geo.userPos}
          radius={geo.radius}
          selected={selected}
          onSelect={(name) => {
            setSelected(name);
            if (!isDesktop) setMobilePane("list");
          }}
          focusTarget={focusTarget}
          active={mapActive}
          theme={theme}
        />
      </section>
    </div>
  );
}
