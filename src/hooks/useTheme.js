import { useEffect, useState } from "react";

const STORAGE_KEY = "sgarcade.theme";
const QUERY = "(prefers-color-scheme: dark)";

export function useTheme() {
  const [pref, setPref] = useState(() => {
    try {
      return localStorage.getItem(STORAGE_KEY);
    } catch {
      return null;
    }
  });

  const [systemDark, setSystemDark] = useState(() =>
    typeof matchMedia !== "undefined" ? matchMedia(QUERY).matches : false,
  );

  useEffect(() => {
    if (typeof matchMedia === "undefined") return undefined;
    const mq = matchMedia(QUERY);
    const onChange = (e) => setSystemDark(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  const theme = pref === "light" || pref === "dark" ? pref : systemDark ? "dark" : "light";

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  function toggle() {
    setPref((prev) => {
      const current = prev === "light" || prev === "dark" ? prev : systemDark ? "dark" : "light";
      const next = current === "dark" ? "light" : "dark";
      try {
        localStorage.setItem(STORAGE_KEY, next);
      } catch {
        // private browsing — toggle still applies for current session
      }
      return next;
    });
  }

  return { theme, toggle };
}
