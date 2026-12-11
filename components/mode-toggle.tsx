"use client"

import { Moon, Sun } from "@/components/icons/solar"
import { useTheme } from "next-themes"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

/**
 * Toggle claro/oscuro. Sin View Transitions: el barrido circular tenía sentido
 * cuando el cambio era de paleta a paleta; aquí los dos temas son el negativo
 * exacto del otro y la animación solo añadía un fotograma de barro.
 *
 * Los dos iconos se montan siempre y los conmuta CSS (`dark:`), no el estado
 * de React: así el HTML del servidor es el mismo que el del cliente y no hay
 * desajuste de hidratación antes de que next-themes resuelva el tema.
 */
export function ModeToggle({ className }: { className?: string }) {
  const { resolvedTheme, setTheme } = useTheme()

  return (
    <Button
      variant="ghost"
      size="icon-sm"
      aria-label="Cambiar tema"
      className={cn("relative", className)}
      onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
    >
      <Sun className="size-4 dark:hidden" />
      <Moon className="hidden size-4 dark:block" />
    </Button>
  )
}
