import { useState } from "react";
import { deleteField, doc, setDoc } from "firebase/firestore";
import { db } from "../../config/firebase.js";
import { GAME_LABEL, STATUS, STATUS_GAMES } from "../../config/constants.js";
import { groupCabs, todaySG } from "../../utils/status.js";
import { IconArrowLeft, IconChevron, IconPlus } from "../ui/Icons.jsx";
import StatusIcon from "../ui/StatusIcon.jsx";

// Stable per-cabinet row tag so editing an ID never splits/merges rows mid-typing.
function tagRows(cabs) {
  const out = [];
  groupCabs(cabs).forEach((g, gi) => {
    g.entries.forEach(({ cab }) => out.push({ ...cab, _row: `r${gi}` }));
  });
  return out;
}

function rowsFromCabs(cabs) {
  const rows = [];
  const byRow = new Map();
  cabs.forEach((cab, idx) => {
    let r = byRow.get(cab._row);
    if (!r) {
      r = { rowKey: cab._row, id: cab.id, entries: [] };
      byRow.set(cab._row, r);
      rows.push(r);
    }
    r.entries.push({ cab, idx });
  });
  return rows;
}

function normalizeStatus(arcade) {
  const out = {};
  for (const g of STATUS_GAMES) {
    const e = arcade?.machineStatus?.[g];
    out[g] = {
      version: e?.version ?? "",
      notes: e?.notes ?? "",
      cabs: tagRows(
        (e?.cabs ?? []).map((c) => ({
          id: c.id ?? "",
          side: c.side ?? "",
          status: c.status ?? "unknown",
          note: c.note ?? "",
          reportedAt: c.reportedAt ?? "",
        })),
      ),
    };
  }
  return out;
}

function MseRow({ game, row, onUpdate, onRemove, onAddSide }) {
  const [open, setOpen] = useState(false);
  const twoSided = game === "maimai";
  const rowIdxs = row.entries.map((e) => e.idx);

  return (
    <div className={`mse-row${open ? " open" : ""}`}>
      <div className="mse-row-top">
        <input
          className="field-input mse-id-input"
          value={row.entries[0].cab.id}
          onChange={(e) => onUpdate(rowIdxs, { id: e.target.value })}
          placeholder="A317"
          aria-label="Cabinet id"
        />

        <div className="mse-sides">
          {row.entries.map(({ cab, idx }) => (
            <span key={idx} className="mse-side">
              {twoSided && <span className="mse-side-label">{cab.side || "—"}</span>}
              <span
                className="mse-st-group"
                role="group"
                aria-label={`Status ${cab.side || ""}`.trim()}
              >
                {STATUS.map((s) => (
                  <button
                    key={s.key}
                    type="button"
                    className={`mse-st-btn s-${s.key}${cab.status === s.key ? " on" : ""}`}
                    aria-pressed={cab.status === s.key}
                    title={s.label}
                    onClick={() => onUpdate([idx], { status: s.key })}
                  >
                    <StatusIcon status={s.key} size={15} />
                    <span className="sr-only">{s.short}</span>
                  </button>
                ))}
              </span>
            </span>
          ))}
        </div>

        <button
          type="button"
          className="mse-expand-btn"
          aria-expanded={open}
          aria-label="Toggle cabinet details"
          onClick={() => setOpen((o) => !o)}
        >
          <IconChevron size={16} />
        </button>
      </div>

      {open && (
        <div className="mse-row-detail">
          {row.entries.map(({ cab, idx }) => (
            <div key={idx} className="mse-side-block">
              {twoSided && <div className="mse-side-head">{cab.side || "—"}</div>}
              <label>
                <span>Note</span>
                <input
                  className="field-input"
                  value={cab.note}
                  onChange={(e) => onUpdate([idx], { note: e.target.value })}
                  placeholder="e.g. 1P button 6 drops inputs"
                />
              </label>
              <label>
                <span>Last reported</span>
                <input
                  type="date"
                  className="field-input mono"
                  value={cab.reportedAt || ""}
                  onChange={(e) => onUpdate([idx], { reportedAt: e.target.value })}
                />
              </label>
              <button
                type="button"
                className="btn btn-sm btn-danger"
                onClick={() => onRemove([idx])}
              >
                Remove side
              </button>
            </div>
          ))}

          <div className="mse-detail-actions">
            {twoSided &&
              ["1P", "2P"]
                .filter((s) => !row.entries.some((e) => e.cab.side === s))
                .map((s) => (
                  <button
                    key={s}
                    type="button"
                    className="btn btn-sm"
                    onClick={() => onAddSide(row, s)}
                  >
                    <IconPlus size={13} />
                    Add {s}
                  </button>
                ))}
            {row.entries.length > 1 && (
              <button
                type="button"
                className="btn btn-sm btn-danger"
                onClick={() => onRemove(rowIdxs)}
              >
                Remove cabinet
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default function MachineStatusEditor({ arcade, onDone, onCancel }) {
  const [form, setForm] = useState(() => normalizeStatus(arcade));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  const setField = (game, key) => (e) =>
    setForm((f) => ({ ...f, [game]: { ...f[game], [key]: e.target.value } }));

  const updateCabs = (game, idxs, patch) =>
    setForm((f) => ({
      ...f,
      [game]: {
        ...f[game],
        cabs: f[game].cabs.map((c, i) => (idxs.includes(i) ? { ...c, ...patch } : c)),
      },
    }));

  const addCab = (game) =>
    setForm((f) => {
      const row = `new-${Date.now()}`;
      const base = { id: "", status: "ok", note: "", reportedAt: "", _row: row };
      const cabs =
        game === "maimai"
          ? [...f[game].cabs, { ...base, side: "1P" }, { ...base, side: "2P" }]
          : [...f[game].cabs, { ...base, side: "" }];
      return { ...f, [game]: { ...f[game], cabs } };
    });

  const removeCabs = (game, idxs) =>
    setForm((f) => ({
      ...f,
      [game]: {
        ...f[game],
        cabs: f[game].cabs.filter((_, i) => !idxs.includes(i)),
      },
    }));

  const addSide = (game, row, side) =>
    setForm((f) => ({
      ...f,
      [game]: {
        ...f[game],
        cabs: [
          ...f[game].cabs,
          { id: row.id, side, status: "ok", note: "", reportedAt: "", _row: row.rowKey },
        ],
      },
    }));

  async function handleSave(e) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const today = todaySG();
      const payload = {};

      for (const g of STATUS_GAMES) {
        const origByKey = new Map(
          (arcade?.machineStatus?.[g]?.cabs ?? []).map((c) => [`${c.id}|${c.side ?? ""}`, c]),
        );

        const cabs = form[g].cabs
          .map((c) => {
            const next = {
              id: c.id.trim(),
              side: g === "maimai" ? c.side || "1P" : null,
              status: c.status,
              note: c.note.trim(),
            };
            const orig = origByKey.get(`${next.id}|${next.side ?? ""}`);
            const changed =
              !orig ||
              next.id !== (orig.id ?? "") ||
              next.side !== (orig.side ?? null) ||
              next.status !== (orig.status ?? "unknown") ||
              next.note !== (orig.note ?? "");
            const datePicked = !!orig && c.reportedAt !== (orig.reportedAt ?? "");
            return {
              ...next,
              reportedAt: changed && !datePicked ? today : c.reportedAt || null,
            };
          })
          .filter((c) => c.id);

        const version = form[g].version.trim();
        const notes = form[g].notes.trim();

        payload[g] =
          cabs.length || version || notes ? { version, notes, asOf: today, cabs } : deleteField();
      }

      await setDoc(doc(db, "arcades", arcade.id), { machineStatus: payload }, { merge: true });
      onDone();
    } catch (err) {
      setError(err.message?.replace("Firebase: ", "") || String(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="admin-editor-card" onSubmit={handleSave}>
      <div className="editor-head">
        <h3>Machine status — {arcade.branch}</h3>
        <button type="button" className="btn" onClick={onCancel}>
          <IconArrowLeft size={15} />
          Back
        </button>
      </div>

      {STATUS_GAMES.map((g) => {
        const rows = rowsFromCabs(form[g].cabs);
        return (
          <fieldset key={g} className="editor-fieldset">
            <legend>
              {GAME_LABEL[g]} · {rows.length} cabinet{rows.length === 1 ? "" : "s"} ·{" "}
              {form[g].cabs.length} entr{form[g].cabs.length === 1 ? "y" : "ies"}
            </legend>

            <div className="mse-meta-grid">
              <label className="field-group">
                <span>Version</span>
                <input
                  className="field-input mono"
                  value={form[g].version}
                  onChange={setField(g, "version")}
                  placeholder="1.65-B"
                />
              </label>
              <label className="field-group">
                <span>Location notes</span>
                <textarea
                  className="field-textarea"
                  rows={2}
                  value={form[g].notes}
                  onChange={setField(g, "notes")}
                  placeholder="Fans installed, layout notes, maintenance cadence…"
                />
              </label>
            </div>

            {rows.length > 0 ? (
              <div className="mse-rows">
                {rows.map((row) => (
                  <MseRow
                    key={row.rowKey}
                    game={g}
                    row={row}
                    onUpdate={(idxs, patch) => updateCabs(g, idxs, patch)}
                    onRemove={(idxs) => removeCabs(g, idxs)}
                    onAddSide={(r, side) => addSide(g, r, side)}
                  />
                ))}
              </div>
            ) : (
              <p className="mse-stamp-note">No cabinets recorded yet.</p>
            )}

            <div>
              <button type="button" className="btn btn-sm" onClick={() => addCab(g)}>
                <IconPlus size={14} />
                Add cabinet
              </button>
            </div>
          </fieldset>
        );
      })}

      <p className="mse-stamp-note">
        Saving automatically stamps “info as of” — and the reported date of changed cabinets — with
        today&apos;s date in Singapore time (UTC+8).
      </p>

      {error && <p className="form-error">{error}</p>}

      <div className="editor-footer">
        <button type="submit" className="btn btn-primary" disabled={busy}>
          {busy ? "Saving…" : "Save status"}
        </button>
        <button type="button" className="btn" onClick={onCancel} disabled={busy}>
          Cancel
        </button>
      </div>
    </form>
  );
}
