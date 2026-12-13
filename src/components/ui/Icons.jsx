function Svg({ size = 18, children, ...rest }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.85"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...rest}
    >
      {children}
    </svg>
  );
}

export function IconBrand({ size = 20 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle
        cx="12"
        cy="12"
        r="9"
        stroke="currentColor"
        strokeWidth="2.1"
        strokeDasharray="4.6 2.5"
        strokeLinecap="round"
      />
      <circle cx="12" cy="12" r="4.4" stroke="currentColor" strokeWidth="1.8" />
      <circle cx="12" cy="12" r="1.6" fill="currentColor" />
    </svg>
  );
}

export function IconSearch({ size = 16 }) {
  return (
    <Svg size={size}>
      <circle cx="11" cy="11" r="7" />
      <line x1="20" y1="20" x2="16.2" y2="16.2" />
    </Svg>
  );
}

export function IconSliders({ size = 16 }) {
  return (
    <Svg size={size}>
      <line x1="4" y1="7" x2="20" y2="7" />
      <line x1="4" y1="12" x2="20" y2="12" />
      <line x1="4" y1="17" x2="20" y2="17" />
      <circle cx="9" cy="7" r="2" fill="var(--surface)" />
      <circle cx="15" cy="12" r="2" fill="var(--surface)" />
      <circle cx="11" cy="17" r="2" fill="var(--surface)" />
    </Svg>
  );
}

export function IconLocate({ size = 16 }) {
  return (
    <Svg size={size}>
      <circle cx="12" cy="12" r="3.5" />
      <circle cx="12" cy="12" r="7.5" />
      <line x1="12" y1="2" x2="12" y2="4.5" />
      <line x1="12" y1="19.5" x2="12" y2="22" />
      <line x1="2" y1="12" x2="4.5" y2="12" />
      <line x1="19.5" y1="12" x2="22" y2="12" />
    </Svg>
  );
}

export function IconList({ size = 18 }) {
  return (
    <Svg size={size}>
      <line x1="8" y1="6" x2="20" y2="6" />
      <line x1="8" y1="12" x2="20" y2="12" />
      <line x1="8" y1="18" x2="20" y2="18" />
      <circle cx="4.2" cy="6" r="1" fill="currentColor" stroke="none" />
      <circle cx="4.2" cy="12" r="1" fill="currentColor" stroke="none" />
      <circle cx="4.2" cy="18" r="1" fill="currentColor" stroke="none" />
    </Svg>
  );
}

export function IconMap({ size = 18 }) {
  return (
    <Svg size={size}>
      <path d="M9 4 3.5 6v14L9 18l6 2 5.5-2V4L15 6 9 4Z" />
      <line x1="9" y1="4" x2="9" y2="18" />
      <line x1="15" y1="6" x2="15" y2="20" />
    </Svg>
  );
}

export function IconPulse({ size = 18 }) {
  return (
    <Svg size={size}>
      <polyline points="2.5 12.5 6.5 12.5 9 5.5 13.5 18.5 16 12.5 21.5 12.5" />
    </Svg>
  );
}

export function IconShield({ size = 18 }) {
  return (
    <Svg size={size}>
      <path d="M12 3.5 5 6v5.5c0 4.4 3 7.4 7 9 4-1.6 7-4.6 7-9V6l-7-2.5Z" />
      <polyline points="9 11.8 11.2 14 15 10" />
    </Svg>
  );
}

export function IconUser({ size = 18 }) {
  return (
    <Svg size={size}>
      <circle cx="12" cy="8" r="3.6" />
      <path d="M4.8 20c1.2-3.4 4-5 7.2-5s6 1.6 7.2 5" />
    </Svg>
  );
}

export function IconSun({ size = 17 }) {
  return (
    <Svg size={size}>
      <circle cx="12" cy="12" r="4" />
      <line x1="12" y1="2.5" x2="12" y2="5" />
      <line x1="12" y1="19" x2="12" y2="21.5" />
      <line x1="4.9" y1="4.9" x2="6.7" y2="6.7" />
      <line x1="17.3" y1="17.3" x2="19.1" y2="19.1" />
      <line x1="2.5" y1="12" x2="5" y2="12" />
      <line x1="19" y1="12" x2="21.5" y2="12" />
      <line x1="4.9" y1="19.1" x2="6.7" y2="17.3" />
      <line x1="17.3" y1="6.7" x2="19.1" y2="4.9" />
    </Svg>
  );
}

export function IconMoon({ size = 17 }) {
  return (
    <Svg size={size}>
      <path d="M20.4 14.8A8.5 8.5 0 0 1 9.2 3.6a8.5 8.5 0 1 0 11.2 11.2Z" />
    </Svg>
  );
}

export function IconHeart({ size = 16, filled = false }) {
  return (
    <Svg size={size}>
      <path
        d="M12 20.5s-7.5-4.8-9.2-9C1.5 8.2 3.7 4.8 7.2 4.8c2 0 3.6 1 4.8 2.6 1.2-1.6 2.8-2.6 4.8-2.6 3.5 0 5.7 3.4 4.4 6.7-1.7 4.2-9.2 9-9.2 9Z"
        fill={filled ? "currentColor" : "none"}
      />
    </Svg>
  );
}

export function IconTrain({ size = 14 }) {
  return (
    <Svg size={size}>
      <rect x="5" y="3.5" width="14" height="14" rx="3" />
      <line x1="5" y1="11.5" x2="19" y2="11.5" />
      <circle cx="8.5" cy="14.5" r="0.8" fill="currentColor" stroke="none" />
      <circle cx="15.5" cy="14.5" r="0.8" fill="currentColor" stroke="none" />
      <line x1="8" y1="17.5" x2="6.5" y2="20.5" />
      <line x1="16" y1="17.5" x2="17.5" y2="20.5" />
    </Svg>
  );
}

export function IconClock({ size = 14 }) {
  return (
    <Svg size={size}>
      <circle cx="12" cy="12" r="8.5" />
      <polyline points="12 7.5 12 12 15 14" />
    </Svg>
  );
}

export function IconUmbrella({ size = 14 }) {
  return (
    <Svg size={size}>
      <path d="M12 3a9 9 0 0 1 9 9H3a9 9 0 0 1 9-9Z" />
      <path d="M12 12v6.5a2 2 0 0 1-4 0" />
    </Svg>
  );
}

export function IconPin({ size = 14 }) {
  return (
    <Svg size={size}>
      <path d="M12 21s-6.5-5.4-6.5-10.2a6.5 6.5 0 0 1 13 0C18.5 15.6 12 21 12 21Z" />
      <circle cx="12" cy="10.5" r="2.2" />
    </Svg>
  );
}

export function IconExternal({ size = 13 }) {
  return (
    <Svg size={size}>
      <path d="M14 4h6v6" />
      <line x1="10" y1="14" x2="20" y2="4" />
      <path d="M18 14v4.5A1.5 1.5 0 0 1 16.5 20h-11A1.5 1.5 0 0 1 4 18.5v-11A1.5 1.5 0 0 1 5.5 6H10" />
    </Svg>
  );
}

export function IconClose({ size = 18 }) {
  return (
    <Svg size={size}>
      <line x1="6" y1="6" x2="18" y2="18" />
      <line x1="18" y1="6" x2="6" y2="18" />
    </Svg>
  );
}

export function IconChevron({ size = 16, className, style }) {
  return (
    <Svg size={size} className={className} style={style}>
      <polyline points="6.5 9.5 12 15 17.5 9.5" />
    </Svg>
  );
}

export function IconArrowLeft({ size = 16 }) {
  return (
    <Svg size={size}>
      <line x1="19" y1="12" x2="5" y2="12" />
      <polyline points="11.5 6 5 12 11.5 18" />
    </Svg>
  );
}

export function IconEdit({ size = 15 }) {
  return (
    <Svg size={size}>
      <path d="M12 20h9" />
      <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7.5 18.5l-4 1 1-4L16.5 3.5Z" />
    </Svg>
  );
}

export function IconPlus({ size = 16 }) {
  return (
    <Svg size={size}>
      <line x1="12" y1="5" x2="12" y2="19" />
      <line x1="5" y1="12" x2="19" y2="12" />
    </Svg>
  );
}

export function IconTrash({ size = 15 }) {
  return (
    <Svg size={size}>
      <polyline points="4 7 20 7" />
      <path d="M9 7V4.5A1.5 1.5 0 0 1 10.5 3h3A1.5 1.5 0 0 1 15 4.5V7" />
      <path d="M6.5 7 7.5 19.5A1.5 1.5 0 0 0 9 21h6a1.5 1.5 0 0 0 1.5-1.5L17.5 7" />
    </Svg>
  );
}

export function IconMail({ size = 16 }) {
  return (
    <Svg size={size}>
      <rect x="3" y="5" width="18" height="14" rx="2.5" />
      <polyline points="3.5 6.5 12 13 20.5 6.5" />
    </Svg>
  );
}

export function IconLogOut({ size = 16 }) {
  return (
    <Svg size={size}>
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
      <polyline points="16 17 21 12 16 7" />
      <line x1="21" y1="12" x2="9" y2="12" />
    </Svg>
  );
}

export function IconLogIn({ size = 16 }) {
  return (
    <Svg size={size}>
      <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4" />
      <polyline points="10 17 15 12 10 7" />
      <line x1="15" y1="12" x2="3" y2="12" />
    </Svg>
  );
}

export function IconTable({ size = 16 }) {
  return (
    <Svg size={size}>
      <rect x="3" y="4" width="18" height="16" rx="2.5" />
      <line x1="3" y1="10" x2="21" y2="10" />
      <line x1="9.5" y1="10" x2="9.5" y2="20" />
    </Svg>
  );
}
