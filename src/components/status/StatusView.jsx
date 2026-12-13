import { useMemo, useState } from "react";
import { useAuth } from "../../auth/useAuth.js";
import {
  CHAIN_COLORS,
  CHAINS,
  GAME_LABEL,
  SHEET_URL,
  STATUS,
  STATUS_GAMES,
} from "../../config/constants.js";
import {
  arcadeHasStatus,
  arcadeWorstStatus,
  formatDate,
  getGameEntry,
  groupCabs,
  summarizeGame,
} from "../../utils/status.js";
import MachineStatusEditor from "../admin/MachineStatusEditor.jsx";
import CabRow from "./CabRow.jsx";
import StatusIcon from "../ui/StatusIcon.jsx";
import { IconArrowLeft, IconEdit, IconSearch } from "../ui/Icons.jsx";

function GameStatusSection({ gameKey, entry }) {
  const sum = summarizeGame(entry);
  if (!sum) return null;

  return (
    <div className="game-status-section">
      <div className="game-status-head">
        <span className={`game-badge g-${gameKey}`}>{GAME_LABEL[gameKey]}</span>
        {entry.version && <span className="version-chip">v{entry.version}</span>}
        <span className="health-ratio">
          {sum.ok}/{sum.total} OK
        </span>
        {entry.asOf && (
          <span className="as-of-label">Info as of {formatDate(entry.asOf)}</span>
        )}
      </div>

      <div className="health-bar-track" aria-hidden="true">
        {STATUS.map((s) => {
          const count = sum.counts[s.key] ?? 0;
          if (!count) return null;
          return (
            <div
              key={s.key}
              className={`health-bar-seg s-${s.key}`}
              style={{ width: `${(count / sum.total) * 100}%` }}
              title={`${s.short}: ${count}`}
            />
          );
        })}
      </div>

      {entry.notes && <p className="game-location-note">{entry.notes}</p>}

      <div className="cab-rows">
        {groupCabs(entry.cabs).map((group) => (
          <CabRow key={group.key} group={group} gameKey={gameKey} />
        ))}
      </div>
    </div>
  );
}

export default function StatusView({ arcades, focus, onExit }) {
  const { isAdmin } = useAuth();
  const withStatus = useMemo(() => arcades.filter(arcadeHasStatus), [arcades]);
  const [selectedId, setSelectedId] = useState(
    () => focus ?? withStatus[0]?.id ?? arcades[0]?.id ?? null,
  );
  const [railQuery, setRailQuery] = useState("");
  const [editing, setEditing] = useState(false);

  const arcade = arcades.find((a) => a.id === selectedId) ?? withStatus[0] ?? arcades[0];

  const groupedArcades = useMemo(() => {
    const present = [...new Set(arcades.map((a) => a.chain))];
    const ordered = [
      ...CHAINS.filter((c) => present.includes(c)),
      ...present.filter((c) => !CHAINS.includes(c)).sort(),
    ];
    return ordered.map((chain) => ({
      chain,
      list: arcades.filter((a) => a.chain === chain),
    }));
  }, [arcades]);

  const filteredGroups = useMemo(() => {
    const q = railQuery.trim().toLowerCase();
    if (!q) return groupedArcades;
    return groupedArcades
      .map((g) => ({
        ...g,
        list: g.list.filter(
          (a) =>
            a.branch.toLowerCase().includes(q) ||
            a.chain.toLowerCase().includes(q) ||
            a.planningArea.toLowerCase().includes(q),
        ),
      }))
      .filter((g) => g.list.length > 0);
  }, [groupedArcades, railQuery]);

  if (!arcade) {
    return (
      <section className="status-page">
        <div className="page-top-bar">
          <div className="page-title-block">
            <h2>Machine status</h2>
          </div>
          <button type="button" className="btn" onClick={onExit}>
            <IconArrowLeft size={15} />
            Back to Explore
          </button>
        </div>
        <div className="empty-state">
          <p>No arcades loaded.</p>
        </div>
      </section>
    );
  }

  if (editing && isAdmin) {
    return (
      <section className="status-page">
        <MachineStatusEditor
          key={arcade.id}
          arcade={arcade}
          onDone={() => setEditing(false)}
          onCancel={() => setEditing(false)}
        />
      </section>
    );
  }

  const noCabs = !STATUS_GAMES.some((gk) => summarizeGame(getGameEntry(arcade, gk)));

  return (
    <section className="status-page">
      <div className="page-top-bar">
        <div className="page-title-block">
          <h2>Machine status</h2>
          <p>Per-cabinet condition reports for maimai &amp; CHUNITHM across Singapore</p>
        </div>
        <button type="button" className="btn" onClick={onExit}>
          <IconArrowLeft size={15} />
          Back to Explore
        </button>
      </div>

      <div className="status-legend-bar" aria-label="Status legend">
        {STATUS.map((s) => (
          <span key={s.key} className="legend-chip" title={s.label}>
            <StatusIcon status={s.key} size={14} />
            <span>{s.short}</span>
          </span>
        ))}
        <span className="legend-note">
          Updated by admins · “Reported” shows last community report date
        </span>
      </div>

      {/* Mobile selector */}
      <div className="status-mobile-picker">
        <select
          value={arcade.id}
          onChange={(e) => setSelectedId(e.target.value)}
          aria-label="Choose an arcade"
        >
          {groupedArcades.map(({ chain, list }) => (
            <optgroup key={chain} label={chain}>
              {list.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.branch}
                  {arcadeHasStatus(a) ? "" : " · no status"}
                </option>
              ))}
            </optgroup>
          ))}
        </select>
        {isAdmin && (
          <button type="button" className="btn btn-primary" onClick={() => setEditing(true)}>
            <IconEdit size={14} />
            Edit
          </button>
        )}
      </div>

      <div className="status-layout">
        {/* Desktop arcade directory rail */}
        <aside className="status-rail" aria-label="Arcade directory">
          <div className="status-rail-search">
            <div className="search-box">
              <span className="search-box-icon" style={{ left: 9 }}>
                <IconSearch size={14} />
              </span>
              <input
                type="search"
                value={railQuery}
                onChange={(e) => setRailQuery(e.target.value)}
                placeholder="Filter locations…"
                aria-label="Filter arcade list"
              />
            </div>
          </div>

          <div className="status-rail-list">
            {filteredGroups.map(({ chain, list }) => (
              <div key={chain} className="rail-chain-group">
                <div className="rail-chain-label">
                  <span
                    className="rail-chain-dot"
                    style={{ background: CHAIN_COLORS[chain] || "#64748b" }}
                  />
                  {chain}
                </div>
                {list.map((a) => {
                  const worst = arcadeWorstStatus(a);
                  return (
                    <button
                      key={a.id}
                      type="button"
                      className={`rail-item ${a.id === arcade.id ? "active" : ""}`}
                      onClick={() => setSelectedId(a.id)}
                    >
                      <span className="rail-item-name">{a.branch}</span>
                      <span
                        className={`rail-health-dot ${worst ? `s-${worst}` : "none"}`}
                        title={worst ? `Worst status: ${worst}` : "No status recorded"}
                      />
                    </button>
                  );
                })}
              </div>
            ))}
          </div>
        </aside>

        {/* Main Arcade Health Detail */}
        <article className="status-detail-card">
          <header className="status-arcade-hero">
            <div className="status-arcade-title-wrap">
              <div className="status-arcade-title-row">
                <h3>{arcade.branch}</h3>
                <span
                  className="chain-badge"
                  style={{ background: CHAIN_COLORS[arcade.chain] || "#64748b" }}
                >
                  {arcade.chain}
                </span>
              </div>
              <span className="status-arcade-sub">
                {arcade.mrt.split("\n")[0]} · {arcade.planningArea}
              </span>
              <div className="price-chips-row">
                {STATUS_GAMES.map((gk) =>
                  arcade.prices?.[gk] ? (
                    <span key={gk} className="price-chip">
                      {GAME_LABEL[gk]}: {arcade.prices[gk]}
                    </span>
                  ) : null,
                )}
              </div>
            </div>

            {isAdmin && (
              <button type="button" className="btn btn-primary" onClick={() => setEditing(true)}>
                <IconEdit size={14} />
                Edit status
              </button>
            )}
          </header>

          {STATUS_GAMES.map((gk) => {
            const entry = getGameEntry(arcade, gk);
            return entry ? (
              <GameStatusSection key={`${arcade.id}:${gk}`} gameKey={gk} entry={entry} />
            ) : null;
          })}

          {noCabs && (
            <div className="empty-state">
              <p>No machine status recorded for this arcade yet.</p>
            </div>
          )}
        </article>
      </div>

      <p className="sheet-attribution">
        Baseline sourced from the{" "}
        <a href={SHEET_URL} target="_blank" rel="noreferrer">
          maimai &amp; CHUNITHM SG public sheet
        </a>
        .
      </p>
    </section>
  );
}
