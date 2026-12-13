import { SHEET_URL } from "../../config/constants.js";
import { useAuth } from "../../auth/useAuth.js";
import VerifyBanner from "../../auth/VerifyBanner.jsx";
import {
  IconBrand,
  IconExternal,
  IconHeart,
  IconLogIn,
  IconLogOut,
  IconMap,
  IconMoon,
  IconPulse,
  IconShield,
  IconSun,
} from "../ui/Icons.jsx";

export default function Header({
  arcadeCount,
  source,
  view,
  onSelectView,
  theme,
  onToggleTheme,
  favoritesOnly,
  onToggleFavoritesOnly,
  onOpenAuth,
}) {
  const { user, isAdmin, verified, favorites, firebaseReady, signOut } = useAuth();

  return (
    <header className="app-header">
      <div className="header-inner">
        <button type="button" className="brand" onClick={() => onSelectView("browse")}>
          <span className="brand-mark" aria-hidden="true">
            <IconBrand size={20} />
          </span>
          <span className="brand-text">
            <span className="brand-title">SG Arcade Finder</span>
            <span className="brand-sub">
              <span className="tabular">{arcadeCount} locations</span>
              {source === "firestore" && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="live-pill" title="Synced live with Firestore">
                    <span className="live-pill-dot" />
                    live
                  </span>
                </>
              )}
            </span>
          </span>
        </button>

        <nav className="header-nav" aria-label="Primary navigation">
          <button
            type="button"
            className={`nav-pill ${view === "browse" ? "active" : ""}`}
            onClick={() => onSelectView("browse")}
          >
            <IconMap size={15} />
            Explore
          </button>
          <button
            type="button"
            className={`nav-pill ${view === "status" ? "active" : ""}`}
            onClick={() => onSelectView("status")}
          >
            <IconPulse size={15} />
            Machine Status
          </button>
          {isAdmin && (
            <button
              type="button"
              className={`nav-pill ${view === "admin" ? "active" : ""}`}
              onClick={() => onSelectView("admin")}
            >
              <IconShield size={15} />
              Admin
            </button>
          )}
        </nav>

        <div className="header-actions">
          <a
            href={SHEET_URL}
            target="_blank"
            rel="noreferrer"
            className="header-sheet-link"
            title="maimai & CHUNITHM SG public sheet"
          >
            <span>Public Sheet</span>
            <IconExternal size={13} />
          </a>

          <button
            type="button"
            className="icon-btn"
            onClick={onToggleTheme}
            title={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
            aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
          >
            {theme === "dark" ? <IconSun size={17} /> : <IconMoon size={17} />}
          </button>

          {!firebaseReady ? (
            <span className="snapshot-tag">Snapshot mode</span>
          ) : !user ? (
            <button type="button" className="btn btn-primary" onClick={onOpenAuth}>
              <IconLogIn size={15} />
              Sign in
            </button>
          ) : (
            <>
              {verified && (
                <button
                  type="button"
                  className={`fav-pill-btn ${favoritesOnly ? "active" : ""}`}
                  onClick={onToggleFavoritesOnly}
                  title="Filter to saved favorites"
                  aria-pressed={favoritesOnly}
                >
                  <IconHeart size={14} filled={favoritesOnly} />
                  <span className="tabular">{favorites.length}</span>
                </button>
              )}
              <div className="account-chip" title={user.email || ""}>
                <span className="account-avatar" aria-hidden="true">
                  {(user.email?.[0] ?? "U").toUpperCase()}
                </span>
                <span className="account-email">{user.email}</span>
                {!verified && <span className="unverified-tag">unverified</span>}
              </div>
              <button
                type="button"
                className="icon-btn"
                onClick={signOut}
                title="Sign out"
                aria-label="Sign out"
              >
                <IconLogOut size={16} />
              </button>
            </>
          )}
        </div>
      </div>
      <VerifyBanner />
    </header>
  );
}
