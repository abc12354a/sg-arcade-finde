// Game keys match the `games` object in src/data/arcades.json
export const GAMES = [
  { key: "maimai", label: "maimai" },
  { key: "chunithm", label: "CHUNITHM" },
  { key: "taiko", label: "Taiko" },
  { key: "iidx", label: "IIDX" },
  { key: "sdvx", label: "SDVX" },
  { key: "ddr", label: "DDR" },
  { key: "jubeat", label: "jubeat" },
  { key: "gitadora", label: "GITADORA" },
  { key: "popn", label: "pop'n music" },
  { key: "drs", label: "DanceRush" },
  { key: "piu", label: "Pump It Up" },
];

export const GAME_LABEL = Object.fromEntries(GAMES.map((g) => [g.key, g.label]));

export const CHAINS = [
  "Virtualand",
  "Paco FunWorld",
  "Timezone",
  "Cow Play Cow Moo",
  "Zone X",
];

export const CHAIN_COLORS = {
  Virtualand: "#e11d48",
  "Paco FunWorld": "#ea580c",
  Timezone: "#2563eb",
  "Cow Play Cow Moo": "#16a34a",
  "Zone X": "#7c3aed",
};

export const REGIONS = ["Central", "East", "North", "North-East", "West"];

// Community source spreadsheet
export const SHEET_URL =
  "https://docs.google.com/spreadsheets/d/1yR7zAoR0DErE5iigS-VMBo4Cm5vlHP46gQsjW-t0MYc/htmlview";

// Games that carry per-cab machine status
export const STATUS_GAMES = ["maimai", "chunithm"];

// Cab status values mirroring the sheet legend. Keys are stored in Firestore.
export const STATUS = [
  { key: "ok", short: "OK", label: "No known or reported problems" },
  { key: "minor", short: "Minor issues", label: "Playable with minor issues" },
  { key: "down", short: "Down", label: "Unplayable in normal circumstances, major issues" },
  { key: "guest", short: "Guest only", label: "Only guest play available" },
  { key: "off", short: "Powered off", label: "Powered off" },
  { key: "unknown", short: "Needs info", label: "Needs more info" },
];

export const STATUS_BY_KEY = Object.fromEntries(STATUS.map((s) => [s.key, s]));

export const RADIUS_OPTIONS = [
  { label: "1 km", meters: 1000 },
  { label: "2 km", meters: 2000 },
  { label: "5 km", meters: 5000 },
];
