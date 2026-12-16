"use client";

import * as React from "react";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { Button } from "@/components/ui/button";

export function ModeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <Button
        variant="outline"
        size="sm"
        aria-label="Alternar tema"
        className="w-9 px-0 sm:w-auto sm:px-2.5"
      >
        <Sun className="h-3.5 w-3.5 opacity-60" aria-hidden="true" />
      </Button>
    );
  }

  const isDark = resolvedTheme === "dark";

  return (
    <Button
      variant="outline"
      size="sm"
      onClick={() => setTheme(isDark ? "light" : "dark")}
      aria-label={isDark ? "Mudar para tema claro" : "Mudar para tema escuro"}
      title={isDark ? "Mudar para tema claro" : "Mudar para tema escuro"}
      className="gap-1.5 px-2.5"
    >
      {isDark ? (
        <>
          <Sun className="h-3.5 w-3.5 text-[var(--muted-strong)]" aria-hidden="true" />
          <span className="hidden sm:inline text-xs font-medium">Claro</span>
        </>
      ) : (
        <>
          <Moon className="h-3.5 w-3.5 text-[var(--muted-strong)]" aria-hidden="true" />
          <span className="hidden sm:inline text-xs font-medium">Escuro</span>
        </>
      )}
    </Button>
  );
}
