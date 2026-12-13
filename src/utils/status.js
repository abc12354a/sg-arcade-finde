import { STATUS_GAMES } from "../config/constants.js";

// Higher = worse; drives worst-status indicators across cards and status view.
export const SEVERITY = { ok: 0, unknown: 1, minor: 2, guest: 3, off: 4, down: 5 };

export function getGameEntry(arcade, gameKey) {
  return arcade?.machineStatus?.[gameKey] ?? null;
}

export function worstStatusOf(cabs) {
  const statusOf = (c) => c.status ?? "unknown";
  return (cabs ?? []).reduce(
    (worst, cab) => (SEVERITY[statusOf(cab)] > SEVERITY[worst] ? statusOf(cab) : worst),
    "ok",
  );
}

// entry = arcade.machineStatus[gameKey] -> { total, ok, counts, worst } | null
export function summarizeGame(entry) {
  const cabs = entry?.cabs ?? [];
  if (!cabs.length) return null;
  const statusOf = (c) => c.status ?? "unknown";
  const counts = {};
  for (const cab of cabs) {
    const k = statusOf(cab);
    counts[k] = (counts[k] ?? 0) + 1;
  }
  return {
    total: cabs.length,
    ok: counts.ok ?? 0,
    counts,
    worst: worstStatusOf(cabs),
  };
}

// Overall worst status across tracked games for an arcade, or null if none.
export function arcadeWorstStatus(arcade) {
  const allCabs = STATUS_GAMES.flatMap((k) => getGameEntry(arcade, k)?.cabs ?? []);
  if (!allCabs.length) return null;
  return worstStatusOf(allCabs);
}

// Group a flat cabs[] by cabinet id, preserving first-appearance order.
// Blank ids never merge (keyed "#idx").
export function groupCabs(cabs) {
  const groups = [];
  const byId = new Map();
  (cabs ?? []).forEach((cab, idx) => {
    const id = cab.id ?? "";
    const key = id.trim() ? id.trim() : `#${idx}`;
    let group = byId.get(key);
    if (!group) {
      group = { id, key, entries: [] };
      byId.set(key, group);
      groups.push(group);
    }
    group.entries.push({ cab, idx });
  });
  return groups;
}

export function arcadeHasStatus(arcade) {
  return STATUS_GAMES.some((k) => {
    const e = getGameEntry(arcade, k);
    return !!e && ((e.cabs?.length ?? 0) > 0 || !!e.version || !!e.notes);
  });
}

// "2026-05-24" -> "24 May 2026"; "" / null / invalid -> ""
export function formatDate(iso) {
  if (!iso) return "";
  const d = new Date(`${iso}T00:00:00`);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString("en-SG", { day: "numeric", month: "short", year: "numeric" });
}

// Current date in Singapore (UTC+8) as "YYYY-MM-DD".
export function todaySG() {
  return new Date(Date.now() + 8 * 60 * 60 * 1000).toISOString().slice(0, 10);
}
