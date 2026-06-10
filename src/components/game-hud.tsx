"use client";

import Link from "next/link";
import { BatteryCharging, Heart, ShieldCheck, Sparkles, Store } from "lucide-react";
import { useGame } from "@/lib/game";

// HUD del jugador: corazones, barra de energía y efectos activos.
// Se muestra dentro de cada juego para que el jugador vea qué puede usar.
export function GameHud({ className = "" }: { className?: string }) {
  const { state, maxHearts } = useGame();

  return (
    <div
      className={`flex flex-wrap items-center gap-x-5 gap-y-2 rounded-2xl border border-border bg-card/80 px-4 py-3 backdrop-blur ${className}`}
    >
      {/* Corazones */}
      <div className="flex items-center gap-1">
        {Array.from({ length: maxHearts }).map((_, i) => (
          <Heart
            key={i}
            className={`h-4 w-4 ${
              i < state.hearts ? "fill-rose-500 text-rose-500" : "text-border"
            }`}
          />
        ))}
        <span className="ml-1.5 text-xs font-semibold text-foreground">
          {state.hearts}/{maxHearts}
        </span>
      </div>

      {/* Barra de energía */}
      <div className="flex min-w-[150px] flex-1 items-center gap-2 sm:max-w-xs">
        <BatteryCharging className="h-4 w-4 shrink-0 text-amber-500" />
        <div className="h-2 flex-1 overflow-hidden rounded-full bg-secondary">
          <div
            className="h-full rounded-full bg-gradient-to-r from-amber-400 to-amber-500 transition-all"
            style={{ width: `${Math.min(100, state.energy)}%` }}
          />
        </div>
        <span className="text-xs font-semibold text-foreground">{state.energy} ⚡</span>
      </div>

      {/* Efectos activos */}
      {state.effects.shieldCharges > 0 && (
        <span className="inline-flex items-center gap-1 rounded-full border border-sky-300 bg-sky-50 px-2 py-0.5 text-[11px] font-medium text-sky-700 dark:border-sky-500/30 dark:bg-sky-500/10 dark:text-sky-300">
          <ShieldCheck className="h-3 w-3" /> Escudo ×{state.effects.shieldCharges}
        </span>
      )}
      {state.effects.xpBoostLessons > 0 && (
        <span className="inline-flex items-center gap-1 rounded-full border border-violet-300 bg-violet-50 px-2 py-0.5 text-[11px] font-medium text-violet-700 dark:border-violet-500/30 dark:bg-violet-500/10 dark:text-violet-300">
          <Sparkles className="h-3 w-3" /> XP ×1.5 ({state.effects.xpBoostLessons})
        </span>
      )}
      {state.aids.full_help > 0 && (
        <span className="hidden items-center gap-1 rounded-full border border-emerald-300 bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-700 sm:inline-flex dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300">
          Ayudas ×{state.aids.full_help}
        </span>
      )}

      <Link
        href="/tienda"
        className="ml-auto inline-flex items-center gap-1.5 text-xs font-medium text-primary hover:underline"
      >
        <Store className="h-3.5 w-3.5" /> Tienda
      </Link>
    </div>
  );
}
