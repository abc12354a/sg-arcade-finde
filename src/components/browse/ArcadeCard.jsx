import {
  CHAIN_COLORS,
  GAME_LABEL,
  GAMES,
  STATUS_GAMES,
} from "../../config/constants.js";
import { getGameEntry, summarizeGame } from "../../utils/status.js";
import { formatDistance, googleMapsUrl } from "../../utils/geo.js";
import {
  IconClock,
  IconExternal,
  IconHeart,
  IconPin,
  IconTrain,
  IconUmbrella,
} from "../ui/Icons.jsx";
import StatusIcon from "../ui/StatusIcon.jsx";

export default function ArcadeCard({
  arcade,
  distance,
  selected,
  onSelect,
  isFavorite,
  onToggleFavorite,
  onOpenStatus,
}) {
  const chainColor = CHAIN_COLORS[arcade.chain] || "#64748b";
  const availableGames = GAMES.filter((g) => arcade.games?.[g.key] > 0);

  const priceLines = GAMES.filter((g) => arcade.prices?.[g.key]).map(
    (g) => `${g.label}: ${arcade.prices[g.key]}`,
  );
  if (!arcade.prices?.maimai && arcade.higherPricing) {
    priceLines.push("maimai pricing: 14 tokens / 4 medals");
  }

  const statusChips = STATUS_GAMES.map((gk) => ({
    gk,
    sum: summarizeGame(getGameEntry(arcade, gk)),
  })).filter((c) => c.sum);

  return (
    <article
      className={`arcade-card ${selected ? "selected" : ""}`}
      style={{ "--chain-color": chainColor }}
      onClick={onSelect}
      data-arcade={arcade.name}
    >
      <div className="card-head">
        <div className="card-title-group">
          <h3 className="card-branch">{arcade.branch}</h3>
          <div className="card-badges-row">
            <span className="chain-badge" style={{ background: chainColor }}>
              {arcade.chain}
            </span>
            <span className="area-tag">
              {arcade.planningArea} · {arcade.region}
            </span>
          </div>
        </div>

        <div className="card-head-right">
          {distance != null && (
            <span className="distance-pill">{formatDistance(distance)}</span>
          )}
          {onToggleFavorite && (
            <button
              type="button"
              className={`fav-icon-btn ${isFavorite ? "active" : ""}`}
              onClick={(e) => {
                e.stopPropagation();
                onToggleFavorite();
              }}
              aria-label={isFavorite ? "Remove from favorites" : "Add to favorites"}
              title={isFavorite ? "Remove from favorites" : "Add to favorites"}
            >
              <IconHeart size={16} filled={isFavorite} />
            </button>
          )}
        </div>
      </div>

      <div className="card-meta">
        <div className="card-meta-row" title="Nearest MRT / LRT">
          <span className="card-meta-icon">
            <IconTrain size={14} />
          </span>
          <span className="card-meta-text pre-wrap">{arcade.mrt}</span>
        </div>

        <div className="card-meta-row" title="Operating hours">
          <span className="card-meta-icon">
            <IconClock size={14} />
          </span>
          <span className="card-meta-text pre-wrap">
            {(arcade.hours ?? []).join("\n")}
            {arcade.mayOpenLate && (
              <span className="meta-footnote"> (may open later than stipulated)</span>
            )}
          </span>
        </div>

        <div className="card-meta-row" title="Sheltered walkway from MRT">
          <span className="card-meta-icon">
            <IconUmbrella size={14} />
          </span>
          <span className="card-meta-text">
            <span className={`sheltered-pill ${arcade.sheltered ? "yes" : "no"}`}>
              {arcade.sheltered ? "Sheltered from MRT" : "Not fully sheltered"}
            </span>
            {arcade.shelteredNote && (
              <span className="meta-footnote"> · {arcade.shelteredNote}</span>
            )}
          </span>
        </div>

        <div className="card-meta-row" title="Address">
          <span className="card-meta-icon">
            <IconPin size={14} />
          </span>
          <span className="card-meta-text">
            {arcade.address}, Singapore <span className="mono">{arcade.postal}</span>
          </span>
        </div>
      </div>

      <div className="card-games">
        {availableGames.map((g) => (
          <span key={g.key} className={`game-badge g-${g.key}`}>
            {g.label}
            {arcade.games[g.key] > 1 && <strong>×{arcade.games[g.key]}</strong>}
          </span>
        ))}
        {arcade.extraGames?.map((g) => (
          <span key={g} className="game-badge extra">
            {g}
          </span>
        ))}
      </div>

      {(priceLines.length > 0 || arcade.yenMedals) && (
        <div className="card-pricing">
          {priceLines.map((line) => (
            <span key={line}>※ {line}</span>
          ))}
          {arcade.yenMedals && <span>¥ maimai cabinets accept 100 yen-medals</span>}
        </div>
      )}

      <div className="card-footer">
        {statusChips.length > 0 && (
          <div className="status-chip-group">
            {statusChips.map(({ gk, sum }) => (
              <button
                key={gk}
                type="button"
                className={`status-chip s-${sum.worst}`}
                onClick={(e) => {
                  e.stopPropagation();
                  onOpenStatus?.();
                }}
                title="Inspect per-cabinet machine status"
              >
                <StatusIcon status={sum.worst} size={13} />
                <span>{GAME_LABEL[gk]}</span>
                <span className="status-chip-count">
                  {sum.ok}/{sum.total}
                </span>
              </button>
            ))}
          </div>
        )}

        <a
          href={googleMapsUrl(arcade)}
          target="_blank"
          rel="noreferrer"
          className="maps-link"
          onClick={(e) => e.stopPropagation()}
          title="Open in Google Maps"
        >
          Google Maps
          <IconExternal size={12} />
        </a>
      </div>
    </article>
  );
}
