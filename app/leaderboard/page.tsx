"use client";

import { useMemo } from "react";
import { Crown, Flame, Medal, Trophy } from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { useProgress } from "@/lib/progress";

type Player = {
  name: string;
  xp: number;
  streak: number;
  you?: boolean;
};

// Competidores de demostración (la plataforma es nueva).
const DEMO_PLAYERS: Player[] = [
  { name: "Dr. ATCG", xp: 1240, streak: 14 },
  { name: "BioHacker_07", xp: 980, streak: 9 },
  { name: "GenomaQueen", xp: 860, streak: 21 },
  { name: "PipelineNinja", xp: 720, streak: 5 },
  { name: "RNA_Wizard", xp: 540, streak: 7 },
  { name: "ProteoMaster", xp: 410, streak: 3 },
  { name: "MetaboMia", xp: 300, streak: 2 },
  { name: "ShellSamurai", xp: 180, streak: 1 },
];

const RANK_STYLES = [
  "border-amber-300 bg-amber-50 text-amber-600 dark:border-amber-500/40 dark:bg-amber-500/10 dark:text-amber-400",
  "border-slate-300 bg-slate-100 text-slate-500 dark:border-slate-500/40 dark:bg-slate-500/10 dark:text-slate-300",
  "border-amber-700/40 bg-amber-100 text-amber-800 dark:border-amber-700/50 dark:bg-amber-700/15 dark:text-amber-500",
];

export default function LeaderboardPage() {
  const { xp, completedCount } = useProgress();

  const ranked = useMemo(() => {
    const you: Player = { name: "Tú", xp, streak: Math.max(completedCount, 0), you: true };
    return [...DEMO_PLAYERS, you].sort((a, b) => b.xp - a.xp);
  }, [xp, completedCount]);

  const yourRank = ranked.findIndex((p) => p.you) + 1;

  return (
    <AppShell active="leaderboard">
      <div className="mb-8 flex items-center gap-3">
        <span className="grid h-12 w-12 place-items-center rounded-xl border border-accent/30 bg-accent/10 text-accent">
          <Trophy className="h-6 w-6" />
        </span>
        <div>
          <h1 className="font-display text-3xl font-bold">Leaderboard</h1>
          <p className="text-sm text-muted-foreground">
            Compite por XP con el resto de jugadores. Vas en el puesto{" "}
            <span className="font-semibold text-primary">#{yourRank}</span>.
          </p>
        </div>
      </div>

      {/* Podio top 3 */}
      <div className="mb-8 grid grid-cols-3 gap-3 sm:gap-5">
        {[ranked[1], ranked[0], ranked[2]].map((p, displayIdx) => {
          const realRank = p === ranked[0] ? 1 : p === ranked[1] ? 2 : 3;
          const heights = ["h-28", "h-36", "h-24"];
          return (
            <div key={p.name} className="flex flex-col items-center justify-end">
              <div
                className={`grid h-12 w-12 place-items-center rounded-full border text-sm font-bold ${
                  p.you ? "border-primary bg-primary/15 text-primary" : "border-accent/40 bg-secondary/60 text-accent"
                }`}
              >
                {p.name.slice(0, 2).toUpperCase()}
              </div>
              <p className="mt-2 max-w-[90px] truncate text-center text-xs font-medium">{p.name}</p>
              <p className="text-[11px] text-muted-foreground">{p.xp} XP</p>
              <div
                className={`mt-2 flex w-full ${heights[displayIdx]} flex-col items-center justify-start rounded-t-xl border border-border bg-card/70 pt-3`}
              >
                {realRank === 1 ? (
                  <Crown className="h-6 w-6 text-amber-500" />
                ) : (
                  <Medal
                    className={`h-5 w-5 ${realRank === 2 ? "text-slate-400" : "text-amber-700 dark:text-amber-500"}`}
                  />
                )}
                <span className="mt-1 font-display text-2xl font-bold text-muted-foreground">
                  {realRank}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Tabla completa */}
      <div className="overflow-hidden rounded-2xl border border-border bg-card/70 backdrop-blur">
        <div className="grid grid-cols-[48px_1fr_auto_auto] gap-3 border-b border-border px-5 py-3 text-[11px] uppercase tracking-wider text-muted-foreground">
          <span>#</span>
          <span>Científico</span>
          <span className="text-right">Racha</span>
          <span className="text-right">XP</span>
        </div>
        {ranked.map((p, i) => {
          const rank = i + 1;
          return (
            <div
              key={p.name}
              className={`grid grid-cols-[48px_1fr_auto_auto] items-center gap-3 border-b border-border/50 px-5 py-3 text-sm transition ${
                p.you ? "bg-primary/10" : "hover:bg-secondary/30"
              }`}
            >
              <span
                className={`grid h-7 w-7 place-items-center rounded-full border text-xs font-bold ${
                  rank <= 3 ? RANK_STYLES[rank - 1] : "border-border bg-background/40 text-muted-foreground"
                }`}
              >
                {rank}
              </span>
              <span className="flex items-center gap-2 font-medium">
                <span className="grid h-7 w-7 place-items-center rounded-full border border-accent/30 bg-secondary/60 text-[10px] font-bold text-accent">
                  {p.name.slice(0, 2).toUpperCase()}
                </span>
                {p.name}
                {p.you && (
                  <span className="rounded-full bg-primary/20 px-2 py-0.5 text-[9px] font-bold uppercase text-primary">
                    Tú
                  </span>
                )}
              </span>
              <span className="flex items-center justify-end gap-1 text-muted-foreground">
                <Flame className="h-3.5 w-3.5 text-accent" /> {p.streak}
              </span>
              <span className="text-right font-semibold text-primary">{p.xp}</span>
            </div>
          );
        })}
      </div>
    </AppShell>
  );
}
