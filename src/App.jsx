import { lazy, Suspense, useCallback, useState } from "react";
import { AuthProvider } from "./auth/AuthContext.jsx";
import { useAuth } from "./auth/useAuth.js";
import AuthModal from "./auth/AuthModal.jsx";
import { useArcades } from "./hooks/useArcades.js";
import { useTheme } from "./hooks/useTheme.js";
import { useGeolocation } from "./hooks/useGeolocation.js";
import { useArcadeFilters } from "./hooks/useArcadeFilters.js";
import Header from "./components/layout/Header.jsx";
import TabBar from "./components/layout/TabBar.jsx";
import MoreSheet from "./components/layout/MoreSheet.jsx";
import BrowseView from "./components/browse/BrowseView.jsx";

const StatusView = lazy(() => import("./components/status/StatusView.jsx"));
const AdminPanel = lazy(() => import("./components/admin/AdminPanel.jsx"));

function LoadingFallback() {
  return (
    <div className="view-loading" role="status">
      <span className="spinner" aria-hidden="true" />
      <span>Loading…</span>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppShell />
    </AuthProvider>
  );
}

function AppShell() {
  const { isAdmin, verified, favorites, toggleFavorite } = useAuth();
  const { arcades, source } = useArcades();
  const { theme, toggle: toggleTheme } = useTheme();
  const geo = useGeolocation();

  const filters = useArcadeFilters({
    arcades,
    favorites,
    userPos: geo.userPos,
    radius: geo.radius,
  });

  const [view, setView] = useState("browse"); // browse | status | admin
  const [statusFocus, setStatusFocus] = useState(null);
  const [showAuth, setShowAuth] = useState(false);
  const [showMore, setShowMore] = useState(false);

  const selectView = useCallback((next) => {
    setView((cur) => (cur === next && next !== "browse" ? "browse" : next));
    if (next === "status") setStatusFocus(null);
  }, []);

  const openArcadeStatus = useCallback((arcadeId) => {
    setStatusFocus(arcadeId);
    setView("status");
  }, []);

  const toggleFavoritesOnly = useCallback(() => {
    filters.setFavoritesOnly((f) => !f);
  }, [filters]);

  return (
    <div className={`app-shell mode-${view}`}>
      <Header
        arcadeCount={arcades.length}
        source={source}
        view={view}
        onSelectView={selectView}
        theme={theme}
        onToggleTheme={toggleTheme}
        favoritesOnly={filters.favoritesOnly}
        onToggleFavoritesOnly={toggleFavoritesOnly}
        onOpenAuth={() => setShowAuth(true)}
      />

      {view === "admin" && isAdmin ? (
        <Suspense fallback={<LoadingFallback />}>
          <AdminPanel arcades={arcades} onExit={() => setView("browse")} />
        </Suspense>
      ) : view === "status" ? (
        <Suspense fallback={<LoadingFallback />}>
          <StatusView
            key={statusFocus ?? "default"}
            arcades={arcades}
            focus={statusFocus}
            onExit={() => setView("browse")}
          />
        </Suspense>
      ) : (
        <BrowseView
          arcades={arcades}
          filters={filters}
          geo={geo}
          favorites={favorites}
          verified={verified}
          onToggleFavorite={toggleFavorite}
          onOpenStatus={openArcadeStatus}
          theme={theme}
        />
      )}

      <TabBar
        view={view}
        isAdmin={isAdmin}
        onSelect={(v) => {
          setShowMore(false);
          selectView(v);
        }}
        onOpenMore={() => setShowMore(true)}
      />

      {showMore && (
        <MoreSheet
          theme={theme}
          onToggleTheme={toggleTheme}
          favoritesOnly={filters.favoritesOnly}
          onToggleFavoritesOnly={toggleFavoritesOnly}
          onOpenAuth={() => setShowAuth(true)}
          onOpenAdmin={() => setView("admin")}
          onClose={() => setShowMore(false)}
        />
      )}

      {showAuth && <AuthModal onClose={() => setShowAuth(false)} />}
    </div>
  );
}
