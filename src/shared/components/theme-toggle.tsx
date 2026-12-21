"use client";

import { Moon, Sun } from "lucide-react";
import { useSyncExternalStore } from "react";
import { useTheme } from "@/providers/theme-provider";
import { useLanguage } from "@/providers/language-provider";
import { cn } from "@/lib/cn";

interface ThemeToggleProps {
  className?: string;
}

const subscribeToHydration = () => () => {};

export function ThemeToggle({ className }: ThemeToggleProps) {
  const { theme, toggleTheme } = useTheme();
  const { t } = useLanguage();
  const mounted = useSyncExternalStore(
    subscribeToHydration,
    () => true,
    () => false,
  );

  const isDark = mounted && theme === "dark";
  const ariaLabel = isDark ? t("themeToggleToLight") : t("themeToggleToDark");

  return (
    <button
      type="button"
      onClick={toggleTheme}
      className={cn(
        "relative inline-flex h-11 w-11 items-center justify-center rounded-lg border border-border bg-surface text-foreground transition-colors hover:bg-muted-soft",
        className,
      )}
      aria-label={mounted ? ariaLabel : t("themeToggleToDark")}
    >
      <Sun
        aria-hidden
        className={cn("h-5 w-5 transition-all duration-200", isDark && "rotate-90 scale-0 opacity-0")}
      />
      <Moon
        aria-hidden
        className={cn(
          "absolute h-5 w-5 rotate-90 scale-0 opacity-0 transition-all duration-200",
          isDark && "rotate-0 scale-100 opacity-100",
        )}
      />
    </button>
  );
}
