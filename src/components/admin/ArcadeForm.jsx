import { useState } from "react";
import { doc, setDoc } from "firebase/firestore";
import { db, slugify } from "../../config/firebase.js";
import { CHAIN_COLORS, GAMES, REGIONS } from "../../config/constants.js";
import { IconArrowLeft } from "../ui/Icons.jsx";

function emptyArcade() {
  return {
    name: "",
    chain: "Virtualand",
    branch: "",
    mrt: "",
    hours: [""],
    mayOpenLate: false,
    sheltered: true,
    shelteredNote: "",
    address: "",
    postal: "",
    lat: 1.3521,
    lng: 103.8198,
    region: "Central",
    planningArea: "",
    higherPricing: false,
    yenMedals: false,
    games: Object.fromEntries(GAMES.map((g) => [g.key, 0])),
    extraGames: [],
    prices: {},
  };
}

export default function ArcadeForm({ initial, onDone, onCancel }) {
  const [form, setForm] = useState(() => {
    const base = initial ?? emptyArcade();
    return {
      ...base,
      hours: (base.hours ?? []).join("\n"),
      extraGames: (base.extraGames ?? []).join(", "),
      shelteredNote: base.shelteredNote ?? "",
      prices: base.prices ?? {},
    };
  });
  const isNew = !initial;
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  const set = (key) => (e) => {
    const value = e.target.type === "checkbox" ? e.target.checked : e.target.value;
    setForm((f) => ({ ...f, [key]: value }));
  };

  async function handleSave(e) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const record = {
        name: form.name.trim(),
        chain: form.chain,
        branch: form.branch.trim(),
        mrt: form.mrt.trim(),
        hours: form.hours
          .split(/\n+/)
          .map((l) => l.trim())
          .filter(Boolean),
        mayOpenLate: !!form.mayOpenLate,
        sheltered: !!form.sheltered,
        shelteredNote: form.shelteredNote.trim() || null,
        address: form.address.trim(),
        postal: String(form.postal).trim(),
        lat: parseFloat(form.lat),
        lng: parseFloat(form.lng),
        region: form.region,
        planningArea: form.planningArea.trim(),
        higherPricing: !!form.higherPricing,
        yenMedals: !!form.yenMedals,
        games: Object.fromEntries(
          GAMES.map((g) => [g.key, Math.max(0, parseInt(form.games[g.key] || 0, 10) || 0)]),
        ),
        extraGames: form.extraGames
          .split(/,\s*/)
          .map((s) => s.trim())
          .filter(Boolean),
        prices: Object.fromEntries(
          GAMES.map((g) => [g.key, (form.prices?.[g.key] ?? "").trim()]).filter(
            ([, v]) => v !== "",
          ),
        ),
      };

      if (!record.name || !record.postal || !record.planningArea) {
        throw new Error("Name, postal code, and planning area are required.");
      }
      if (!Number.isFinite(record.lat) || !Number.isFinite(record.lng)) {
        throw new Error("Invalid latitude or longitude.");
      }

      const id = initial?.id ?? slugify(record.name);
      // Merge preserves fields managed elsewhere (e.g. machineStatus)
      await setDoc(doc(db, "arcades", id), record, { merge: true });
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
        <h3>{isNew ? "New arcade" : `Edit ${initial.branch}`}</h3>
        <button type="button" className="btn" onClick={onCancel}>
          <IconArrowLeft size={15} />
          Back to list
        </button>
      </div>

      <div className="admin-form-grid">
        <label className="field-group">
          <span>Full name *</span>
          <input
            className="field-input"
            required
            value={form.name}
            onChange={set("name")}
            placeholder="Virtualand – Bugis+"
          />
        </label>

        <label className="field-group">
          <span>Chain</span>
          <select className="field-select" value={form.chain} onChange={set("chain")}>
            {Object.keys(CHAIN_COLORS).map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </label>

        <label className="field-group">
          <span>Branch</span>
          <input
            className="field-input"
            value={form.branch}
            onChange={set("branch")}
            placeholder="Bugis+"
          />
        </label>

        <label className="field-group">
          <span>Postal code *</span>
          <input
            className="field-input mono"
            required
            value={form.postal}
            onChange={set("postal")}
            placeholder="188067"
          />
        </label>

        <label className="field-group">
          <span>Region</span>
          <select className="field-select" value={form.region} onChange={set("region")}>
            {REGIONS.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
        </label>

        <label className="field-group">
          <span>Planning area *</span>
          <input
            className="field-input"
            required
            value={form.planningArea}
            onChange={set("planningArea")}
            placeholder="Downtown Core"
          />
        </label>

        <label className="field-group">
          <span>Latitude</span>
          <input
            type="number"
            step="any"
            className="field-input mono"
            value={form.lat}
            onChange={set("lat")}
          />
        </label>

        <label className="field-group">
          <span>Longitude</span>
          <input
            type="number"
            step="any"
            className="field-input mono"
            value={form.lng}
            onChange={set("lng")}
          />
        </label>

        <label className="field-group span-2">
          <span>Address</span>
          <input
            className="field-input"
            value={form.address}
            onChange={set("address")}
            placeholder="201 Victoria St #05-04"
          />
        </label>

        <label className="field-group span-2">
          <span>Nearest MRT (multiple lines allowed)</span>
          <textarea
            className="field-textarea"
            rows={2}
            value={form.mrt}
            onChange={set("mrt")}
            placeholder="EW12/DT14 Bugis (Exit C)"
          />
        </label>

        <label className="field-group span-2">
          <span>Operating hours (one per line)</span>
          <textarea
            className="field-textarea"
            rows={3}
            value={form.hours}
            onChange={set("hours")}
            placeholder={"11:30am - 10pm (Mon - Thu)\n11am - 11pm (Fri & Sat)"}
          />
        </label>

        <label className="field-group span-2">
          <span>Sheltered note</span>
          <input
            className="field-input"
            value={form.shelteredNote}
            onChange={set("shelteredNote")}
            placeholder="e.g. bus from Pasir Ris Int (optional)"
          />
        </label>
      </div>

      <div className="admin-checks">
        <label>
          <input type="checkbox" checked={form.sheltered} onChange={set("sheltered")} />
          Sheltered walkway
        </label>
        <label>
          <input type="checkbox" checked={form.mayOpenLate} onChange={set("mayOpenLate")} />
          May open late
        </label>
        <label>
          <input type="checkbox" checked={form.higherPricing} onChange={set("higherPricing")} />
          Higher maimai pricing (legacy fallback)
        </label>
        <label>
          <input type="checkbox" checked={form.yenMedals} onChange={set("yenMedals")} />
          Accepts yen medals
        </label>
      </div>

      <fieldset className="editor-fieldset">
        <legend>Cabinet counts</legend>
        <div className="games-count-grid">
          {GAMES.map((g) => (
            <label key={g.key}>
              <span>{g.label}</span>
              <input
                type="number"
                min={0}
                className="field-input"
                value={form.games[g.key]}
                onChange={(e) =>
                  setForm((f) => ({
                    ...f,
                    games: { ...f.games, [g.key]: e.target.value },
                  }))
                }
              />
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset className="editor-fieldset">
        <legend>Per-game pricing (free text)</legend>
        <div className="games-price-grid">
          {GAMES.map((g) => (
            <label key={g.key}>
              <span>{g.label}</span>
              <input
                className="field-input"
                value={form.prices[g.key] ?? ""}
                onChange={(e) =>
                  setForm((f) => ({
                    ...f,
                    prices: { ...f.prices, [g.key]: e.target.value },
                  }))
                }
                placeholder="e.g. 14 tokens / 4 medals"
              />
            </label>
          ))}
        </div>
      </fieldset>

      <label className="field-group">
        <span>Other games (comma-separated)</span>
        <input
          className="field-input"
          value={form.extraGames}
          onChange={set("extraGames")}
          placeholder="Reflec Beat, Nostalgia"
        />
      </label>

      {error && <p className="form-error">{error}</p>}

      <div className="editor-footer">
        <button type="submit" className="btn btn-primary" disabled={busy}>
          {busy ? "Saving…" : "Save changes"}
        </button>
        <button type="button" className="btn" onClick={onCancel} disabled={busy}>
          Cancel
        </button>
      </div>
    </form>
  );
}
