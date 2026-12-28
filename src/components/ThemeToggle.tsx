"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";

// Keep icon transitions enabled while next-themes suppresses page-wide transitions.
const iconClassName =
  "col-start-1 row-start-1 size-5 motion-safe:transition-[opacity,scale,filter]! motion-safe:duration-200 motion-reduce:transition-none";

export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();

  return (
    <button
      type="button"
      className="text-muted-foreground hover:bg-accent hover:text-accent-foreground focus-visible:outline-ring grid size-11 place-items-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 motion-reduce:transition-none"
      onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
    >
      <Moon
        aria-hidden="true"
        className={`${iconClassName} dark:scale-75 dark:opacity-0 dark:blur-[3px]`}
      />
      <Sun
        aria-hidden="true"
        className={`${iconClassName} scale-75 opacity-0 blur-[3px] dark:scale-100 dark:opacity-100 dark:blur-none`}
      />
      <span className="sr-only dark:hidden">切換至深色模式</span>
      <span className="sr-only hidden dark:block">切換至淺色模式</span>
    </button>
  );
}
