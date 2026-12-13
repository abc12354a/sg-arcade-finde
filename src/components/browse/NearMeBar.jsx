import { RADIUS_OPTIONS } from "../../config/constants.js";
import { formatDistance } from "../../utils/geo.js";
import { IconClose, IconLocate } from "../ui/Icons.jsx";

export default function NearMeBar({
  userPos,
  geoError,
  nearest,
  radius,
  onRadiusChange,
  onSelectArcade,
  onClear,
}) {
  if (!userPos && !geoError) return null;

  return (
    <>
      {geoError && (
        <div className="geo-error-bar" role="alert">
          <span>{geoError}</span>
          <button
            type="button"
            className="search-clear-btn"
            style={{ position: "static", transform: "none" }}
            onClick={onClear}
            aria-label="Dismiss error"
          >
            <IconClose size={14} />
          </button>
        </div>
      )}

      {userPos && (
        <div className="nearme-strip">
          <div className="nearme-top">
            <span className="nearme-coords mono">
              <IconLocate size={13} />
              {userPos.lat.toFixed(4)}, {userPos.lng.toFixed(4)}
            </span>

            <div className="nearme-radius-row">
              <span className="nearme-radius-label">Within</span>
              {RADIUS_OPTIONS.map((r) => (
                <button
                  key={r.meters}
                  type="button"
                  className={`radius-pill ${radius === r.meters ? "active" : ""}`}
                  onClick={() => onRadiusChange(radius === r.meters ? null : r.meters)}
                >
                  {r.label}
                </button>
              ))}
              <button type="button" className="btn btn-sm btn-ghost" onClick={onClear}>
                Clear
              </button>
            </div>
          </div>

          {nearest && (
            <button
              type="button"
              className="nearest-callout"
              onClick={() => onSelectArcade(nearest.arcade.name)}
            >
              <span className="nearest-callout-info">
                <span className="nearest-eyebrow">Nearest arcade</span>
                <span className="nearest-name">{nearest.arcade.name}</span>
                <span className="nearest-mrt">{nearest.arcade.mrt.split("\n")[0]}</span>
              </span>
              <span className="nearest-dist">{formatDistance(nearest.distance)}</span>
            </button>
          )}
        </div>
      )}
    </>
  );
}
