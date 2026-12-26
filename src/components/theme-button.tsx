"use client";

import { useTheme } from "next-themes";
import type { ReactNode } from "react";

export function ThemeButton(props: { className: string; children: ReactNode }) {
  const { theme, setTheme } = useTheme();

  return (
    <button
      type="button"
      aria-label="Switch between light and dark"
      onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
      {...props}
    />
  );
}
