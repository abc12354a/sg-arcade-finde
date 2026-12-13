import { IconMap, IconPulse, IconShield, IconUser } from "../ui/Icons.jsx";

export default function TabBar({ view, isAdmin, onSelect, onOpenMore }) {
  const items = [
    { key: "browse", label: "Explore", icon: IconMap },
    { key: "status", label: "Status", icon: IconPulse },
    ...(isAdmin ? [{ key: "admin", label: "Admin", icon: IconShield }] : []),
  ];

  return (
    <nav className="tab-bar" aria-label="Main navigation">
      {items.map(({ key, label, icon: Icon }) => (
        <button
          key={key}
          type="button"
          className={`tab-item ${view === key ? "active" : ""}`}
          onClick={() => onSelect(key)}
        >
          <Icon size={20} />
          <span>{label}</span>
        </button>
      ))}
      <button type="button" className="tab-item" onClick={onOpenMore}>
        <IconUser size={20} />
        <span>More</span>
      </button>
    </nav>
  );
}
