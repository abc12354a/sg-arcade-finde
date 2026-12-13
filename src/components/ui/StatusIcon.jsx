// Crisp, semantic SVG icons for machine status keys (ok | minor | down | guest | off | unknown).
export default function StatusIcon({ status = "unknown", size = 15 }) {
  const props = {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "var(--st, currentColor)",
    strokeWidth: 2.1,
    strokeLinecap: "round",
    strokeLinejoin: "round",
    "aria-hidden": true,
    className: `status-svg s-${status}`,
  };

  switch (status) {
    case "ok":
      return (
        <svg {...props}>
          <circle cx="12" cy="12" r="9" />
          <polyline points="8.5 12.2 11 14.7 16 9.5" />
        </svg>
      );
    case "minor":
      return (
        <svg {...props}>
          <path d="M10.4 4.3 2.8 17.5a1.8 1.8 0 0 0 1.6 2.7h15.2a1.8 1.8 0 0 0 1.6-2.7L13.6 4.3a1.8 1.8 0 0 0-3.2 0Z" />
          <line x1="12" y1="9.5" x2="12" y2="13.5" />
          <circle cx="12" cy="16.7" r="0.9" fill="var(--st, currentColor)" stroke="none" />
        </svg>
      );
    case "down":
      return (
        <svg {...props}>
          <circle cx="12" cy="12" r="9" />
          <line x1="9" y1="9" x2="15" y2="15" />
          <line x1="15" y1="9" x2="9" y2="15" />
        </svg>
      );
    case "guest":
      return (
        <svg {...props}>
          <circle cx="12" cy="12" r="9" />
          <line x1="12" y1="8" x2="12" y2="15.5" />
          <polyline points="8.8 12.8 12 16 15.2 12.8" />
        </svg>
      );
    case "off":
      return (
        <svg {...props}>
          <path d="M12 3.5v7.5" />
          <path d="M7.5 6.4a7.5 7.5 0 1 0 9 0" />
        </svg>
      );
    default:
      return (
        <svg {...props}>
          <circle cx="12" cy="12" r="9" />
          <path d="M9.6 9.6a2.5 2.5 0 0 1 4.8.8c0 1.6-2.4 2-2.4 3.4" />
          <circle cx="12" cy="16.8" r="0.9" fill="var(--st, currentColor)" stroke="none" />
        </svg>
      );
  }
}
