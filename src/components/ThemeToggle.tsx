"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";

export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();

  return (
    <button
      type="button"
      className="text-muted-foreground hover:bg-accent hover:text-accent-foreground focus-visible:outline-ring grid size-11 place-items-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 motion-reduce:transition-none"
      onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
    >
      <span className="dark:hidden">
        <Moon aria-hidden="true" className="size-5" />
        <span className="sr-only">切換至深色模式</span>
      </span>
      <span className="hidden dark:block">
        <Sun aria-hidden="true" className="size-5" />
        <span className="sr-only">切換至淺色模式</span>
      </span>
    </button>
  );
}
