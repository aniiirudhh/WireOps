export type ThemeMode = "dark" | "light";
export const THEME_STORAGE_KEY = "wireops-theme";

export function getInitialTheme(): ThemeMode {
  try {
    const stored = localStorage.getItem(THEME_STORAGE_KEY);
    if (stored === "light" || stored === "dark") return stored;
  } catch {}
  return "dark";
}
