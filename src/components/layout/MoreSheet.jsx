import { SHEET_URL } from "../../config/constants.js";
import { useAuth } from "../../auth/useAuth.js";
import BottomSheet from "../ui/BottomSheet.jsx";
import {
  IconExternal,
  IconHeart,
  IconLogIn,
  IconLogOut,
  IconMoon,
  IconShield,
  IconSun,
  IconTable,
} from "../ui/Icons.jsx";

export default function MoreSheet({
  theme,
  onToggleTheme,
  favoritesOnly,
  onToggleFavoritesOnly,
  onOpenAuth,
  onOpenAdmin,
  onClose,
}) {
  const { user, isAdmin, verified, favorites, firebaseReady, signOut } = useAuth();

  return (
    <BottomSheet title="More" onClose={onClose}>
      <div className="more-sheet">
        {firebaseReady && user && (
          <div className="more-account-card">
            <span className="account-avatar" aria-hidden="true">
              {(user.email?.[0] ?? "U").toUpperCase()}
            </span>
            <div>
              <div className="more-account-email">{user.email}</div>
              <div className="more-account-meta">
                {verified ? (isAdmin ? "Admin account" : "Verified account") : "Email not verified"}
              </div>
            </div>
          </div>
        )}

        <button type="button" className="more-row" onClick={onToggleTheme}>
          <span className="more-row-icon">
            {theme === "dark" ? <IconSun size={16} /> : <IconMoon size={16} />}
          </span>
          <span>{theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}</span>
        </button>

        {firebaseReady && !user && (
          <button
            type="button"
            className="more-row"
            onClick={() => {
              onClose();
              onOpenAuth();
            }}
          >
            <span className="more-row-icon">
              <IconLogIn size={16} />
            </span>
            <span>Sign in / Register</span>
          </button>
        )}

        {firebaseReady && user && verified && (
          <button
            type="button"
            className={`more-row ${favoritesOnly ? "on" : ""}`}
            onClick={onToggleFavoritesOnly}
          >
            <span className="more-row-icon">
              <IconHeart size={15} filled={favoritesOnly} />
            </span>
            <span>Favorites only</span>
            <span className="more-row-badge tabular">
              {favorites.length} · {favoritesOnly ? "On" : "Off"}
            </span>
          </button>
        )}

        {firebaseReady && user && isAdmin && (
          <button
            type="button"
            className="more-row"
            onClick={() => {
              onClose();
              onOpenAdmin();
            }}
          >
            <span className="more-row-icon">
              <IconShield size={16} />
            </span>
            <span>Admin panel</span>
          </button>
        )}

        <a className="more-row" href={SHEET_URL} target="_blank" rel="noreferrer">
          <span className="more-row-icon">
            <IconTable size={16} />
          </span>
          <span>maimai &amp; CHUNITHM SG sheet</span>
          <span className="more-row-badge">
            <IconExternal size={14} />
          </span>
        </a>

        {firebaseReady && user && (
          <button
            type="button"
            className="more-row"
            onClick={() => {
              signOut();
              onClose();
            }}
          >
            <span className="more-row-icon">
              <IconLogOut size={16} />
            </span>
            <span>Sign out</span>
          </button>
        )}
      </div>
    </BottomSheet>
  );
}
