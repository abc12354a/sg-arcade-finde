import { useState } from "react";
import { STATUS_BY_KEY } from "../../config/constants.js";
import { formatDate, worstStatusOf } from "../../utils/status.js";
import { IconChevron } from "../ui/Icons.jsx";
import StatusIcon from "../ui/StatusIcon.jsx";

// One cabinet row: collapsed = cabinet ID + per-side status slots.
// Click to expand each side's full status, notes, and last-reported date.
export default function CabRow({ group, gameKey }) {
  const [open, setOpen] = useState(false);
  const twoSided = gameKey === "maimai";
  const worst = worstStatusOf(group.entries.map((e) => e.cab));

  const slots = twoSided
    ? [
        { side: "1P", entry: group.entries.find((e) => e.cab.side === "1P") },
        { side: "2P", entry: group.entries.find((e) => e.cab.side === "2P") },
        ...group.entries
          .filter((e) => e.cab.side !== "1P" && e.cab.side !== "2P")
          .map((e) => ({ side: e.cab.side || "", entry: e })),
      ]
    : group.entries.map((e) => ({ side: null, entry: e }));

  return (
    <div className={`cab-row s-${worst}${open ? " open" : ""}`}>
      <button
        type="button"
        className="cab-row-btn"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
      >
        <strong className="cab-row-id">{group.id || "—"}</strong>
        <span className="cab-row-slots">
          {slots.map(({ side, entry }, i) => {
            if (!entry) {
              return (
                <span key={`empty-${i}`} className="cab-slot cab-slot-empty" title="Not listed">
                  {twoSided && <span className="cab-slot-side">{side}</span>}
                  <span aria-hidden="true">—</span>
                  <span className="sr-only">not listed</span>
                </span>
              );
            }
            const status = STATUS_BY_KEY[entry.cab.status] ?? STATUS_BY_KEY.unknown;
            const title = [
              `${side ? `${side}: ` : ""}${status.label}`,
              entry.cab.note,
              entry.cab.reportedAt ? `reported ${formatDate(entry.cab.reportedAt)}` : null,
            ]
              .filter(Boolean)
              .join("\n");

            return (
              <span key={`${side}-${i}`} className={`cab-slot s-${status.key}`} title={title}>
                {twoSided && <span className="cab-slot-side">{side}</span>}
                <StatusIcon status={status.key} size={14} />
                <span className="sr-only">{`${side ? `${side} ` : ""}${status.short}`}</span>
                {entry.cab.note && (
                  <span className="cab-note-dot" aria-hidden="true" title="Has notes" />
                )}
              </span>
            );
          })}
        </span>
        <IconChevron size={15} className="cab-chevron" />
      </button>

      {open && (
        <div className="cab-row-detail">
          {group.entries.map(({ cab, idx }) => {
            const status = STATUS_BY_KEY[cab.status] ?? STATUS_BY_KEY.unknown;
            return (
              <div key={idx} className="cab-detail-item">
                <div className="cab-detail-head">
                  {twoSided && <span className="cab-side-tag">{cab.side || "—"}</span>}
                  <StatusIcon status={status.key} size={14} />
                  <span>{status.short}</span>
                </div>
                {cab.note && <p className="cab-detail-note">{cab.note}</p>}
                <span className="cab-detail-date">
                  {cab.reportedAt ? `Reported ${formatDate(cab.reportedAt)}` : "No report date"}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
