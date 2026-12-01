"use client";

import { useEffect, useRef } from "react";
import { themeKey } from "@/lib/theme";

export function ThemeSwitch() {
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (input.current) {
      input.current.checked = document.documentElement.dataset.theme === "dark";
    }
  }, []);

  function changeTheme(dark: boolean) {
    const theme = dark ? "dark" : "light";
    document.documentElement.dataset.theme = theme;

    try {
      localStorage.setItem(themeKey, theme);
    } catch {
      // The switch still works when browser storage is unavailable.
    }
  }

  return (
    <label className="theme-switch">
      <span>
        <span className="theme-label">Dark mode</span>
        <span className="theme-hint">Saved on this browser.</span>
      </span>
      <span className="theme-control">
        <input
          aria-label="Dark mode"
          className="theme-input"
          onChange={(event) => changeTheme(event.currentTarget.checked)}
          ref={input}
          role="switch"
          type="checkbox"
        />
        <span className="theme-track" />
        <span className="theme-thumb" />
      </span>
    </label>
  );
}
