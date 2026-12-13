import { useEffect, useMemo } from "react";
import L from "leaflet";
import { Circle, MapContainer, Marker, Popup, TileLayer, useMap } from "react-leaflet";
import { CHAIN_COLORS } from "../../config/constants.js";

const TILE_URLS = {
  light: "https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png",
  dark: "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png",
};

const TILE_ATTRIBUTION =
  '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/">CARTO</a>';

function makeArcadeIcon(chain, selected) {
  const color = CHAIN_COLORS[chain] || "#64748b";
  return L.divIcon({
    className: `arcade-pin${selected ? " selected" : ""}`,
    html: `<span class="arcade-pin-dot" style="background:${color};--pin-color:${color}"></span>`,
    iconSize: [16, 16],
    iconAnchor: [8, 8],
    popupAnchor: [0, -10],
  });
}

const USER_ICON = L.divIcon({
  className: "user-pin",
  html: '<span class="user-pin-core"></span>',
  iconSize: [14, 14],
  iconAnchor: [7, 7],
});

// Safely pans/zooms when focusTarget changes. Skips while hidden on mobile
// (0x0 container would cause Leaflet's flyTo to produce NaN coordinates).
function Recenter({ target, zoom, show }) {
  const map = useMap();
  const lat = target?.lat;
  const lng = target?.lng;

  useEffect(() => {
    if (lat == null || lng == null || !show) return;
    const el = map.getContainer();
    if (!el.clientWidth || !el.clientHeight) return;
    map.invalidateSize();
    map.flyTo([lat, lng], zoom ?? Math.max(map.getZoom(), 14), { duration: 0.55 });
  }, [lat, lng, zoom, show, map]);

  return null;
}

function InvalidateOnShow({ show }) {
  const map = useMap();
  useEffect(() => {
    if (!show) return undefined;
    const t = setTimeout(() => map.invalidateSize(), 60);
    return () => clearTimeout(t);
  }, [show, map]);
  return null;
}

export default function MapView({
  arcades,
  chains,
  userPos,
  radius,
  selected,
  onSelect,
  focusTarget,
  active = true,
  theme = "light",
}) {
  const center = useMemo(() => userPos ?? { lat: 1.3521, lng: 103.8198 }, [userPos]);

  // Offset arcades sharing the same building coordinates so pins never fully stack
  const positioned = useMemo(() => {
    const seen = new Map();
    return arcades.map((a) => {
      const key = `${a.lat},${a.lng}`;
      const i = seen.get(key) ?? 0;
      seen.set(key, i + 1);
      return {
        ...a,
        posLat: a.lat + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 0.00022,
        posLng: a.lng,
      };
    });
  }, [arcades]);

  const tileUrl = theme === "dark" ? TILE_URLS.dark : TILE_URLS.light;

  return (
    <div className="map-canvas">
      <MapContainer
        center={[center.lat, center.lng]}
        zoom={userPos ? 13 : 11}
        style={{ width: "100%", height: "100%" }}
        scrollWheelZoom
      >
        <TileLayer key={theme} attribution={TILE_ATTRIBUTION} url={tileUrl} />

        <Recenter target={focusTarget} show={active} />
        <InvalidateOnShow show={active} />

        {userPos && radius && (
          <Circle
            center={[userPos.lat, userPos.lng]}
            radius={radius}
            pathOptions={{
              color: "#4f46e5",
              fillColor: "#4f46e5",
              fillOpacity: 0.08,
              weight: 1.5,
              dashArray: "5 5",
            }}
          />
        )}

        {userPos && (
          <Marker position={[userPos.lat, userPos.lng]} icon={USER_ICON} interactive={false} />
        )}

        {positioned.map((a) => (
          <Marker
            key={a.id ?? a.name}
            position={[a.posLat, a.posLng]}
            icon={makeArcadeIcon(a.chain, selected === a.name)}
            eventHandlers={{ click: () => onSelect(a.name) }}
          >
            <Popup>
              <div className="map-popup">
                <div className="map-popup-head">
                  <span className="map-popup-title">{a.branch}</span>
                </div>
                <span
                  className="chain-badge"
                  style={{
                    background: CHAIN_COLORS[a.chain] || "#64748b",
                    alignSelf: "flex-start",
                  }}
                >
                  {a.chain}
                </span>
                <span className="map-popup-addr">
                  {a.address}, S({a.postal})
                </span>
                <div className="map-popup-games">
                  <span>maimai ×{a.games?.maimai ?? 0}</span>
                  <span>·</span>
                  <span>CHUNITHM ×{a.games?.chunithm ?? 0}</span>
                </div>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>

      <div className="map-legend" aria-label="Chain color legend">
        {chains.map((c) => (
          <span key={c} className="map-legend-item">
            <span className="map-legend-dot" style={{ background: CHAIN_COLORS[c] }} />
            {c}
          </span>
        ))}
      </div>
    </div>
  );
}
