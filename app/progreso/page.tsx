"use client";

import Link from "next/link";
import {
  Activity,
  Award,
  BookOpen,
  CheckCircle2,
  Code2,
  Database,
  Dna,
  FlaskConical,
  Languages,
  Microscope,
  Sparkles,
  Terminal,
  Trophy,
} from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { useProgress } from "@/lib/progress";
import { COURSES } from "@/data/courses";
import { Button } from "@/components/ui/button";

const ICONS = {
  code: Code2,
  database: Database,
  languages: Languages,
  terminal: Terminal,
  dna: Dna,
  microscope: Microscope,
  activity: Activity,
  flask: FlaskConical,
} as const;

export default function ProgresoPage() {
  const { xp, completedCount, courseProgress } = useProgress();

  const totalLessons = COURSES.reduce((a, c) => a + c.lessons.length, 0);
  const coursesStarted = COURSES.filter((c) => courseProgress(c.id).done > 0).length;
  const coursesCompleted = COURSES.filter((c) => {
    const p = courseProgress(c.id);
    return p.total > 0 && p.done === p.total;
  }).length;

  // Nivel basado en XP (cada 200 XP = 1 nivel)
  const level = Math.floor(xp / 200) + 1;
  const xpInLevel = xp % 200;
  const levelPct = Math.round((xpInLevel / 200) * 100);

  return (
    <AppShell active="progreso">
      <div className="mb-8 flex items-center gap-3">
        <span className="grid h-12 w-12 place-items-center rounded-xl border border-accent/30 bg-accent/10 text-accent">
          <Activity className="h-6 w-6" />
        </span>
        <div>
          <h1 className="font-display text-3xl font-bold">Mi progreso</h1>
          <p className="text-sm text-muted-foreground">Tu avance en toda la plataforma Aline.</p>
        </div>
      </div>

      {/* Tarjeta de nivel */}
      <section className="relative overflow-hidden rounded-2xl border border-border bg-gradient-to-br from-card via-card to-background p-6">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <div className="grid h-16 w-16 place-items-center rounded-full border border-primary/40 bg-primary/10 font-display text-2xl font-bold text-primary text-glow-neon">
              {level}
            </div>
            <div>
              <p className="text-xs uppercase tracking-wider text-accent">Nivel actual</p>
              <p className="font-display text-xl font-bold">Científico nivel {level}</p>
              <p className="text-sm text-muted-foreground">{xp} XP acumulados</p>
            </div>
          </div>
          <div className="w-full sm:max-w-xs">
            <div className="mb-1 flex items-center justify-between text-xs text-muted-foreground">
              <span>Nivel {level}</span>
              <span>
                {xpInLevel}/200 XP → Nivel {level + 1}
              </span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-secondary/60">
              <div className="h-full rounded-full bg-primary glow-neon" style={{ width: `${levelPct}%` }} />
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard icon={Sparkles} label="XP total" value={xp} />
        <StatCard icon={CheckCircle2} label="Lecciones" value={`${completedCount}/${totalLessons}`} />
        <StatCard icon={BookOpen} label="Cursos iniciados" value={coursesStarted} />
        <StatCard icon={Trophy} label="Cursos completados" value={coursesCompleted} />
      </div>

      {/* Progreso por curso */}
      <h2 className="mt-8 mb-4 font-display text-lg font-semibold">Progreso por curso</h2>
      <div className="space-y-3">
        {COURSES.map((c) => {
          const Icon = ICONS[c.icon];
          const prog = courseProgress(c.id);
          const complete = prog.total > 0 && prog.done === prog.total;
          return (
            <Link
              key={c.id}
              href={`/course/${c.id}`}
              className="group flex items-center gap-4 rounded-xl border border-border bg-card/60 p-4 transition hover:border-accent/40 hover:bg-card"
            >
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-lg bg-accent/10 text-accent">
                <Icon className="h-5 w-5" />
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <p className="truncate font-display text-sm font-semibold">{c.name}</p>
                  {complete && (
                    <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-primary/15 px-2 py-0.5 text-[10px] font-semibold text-primary">
                      <Award className="h-3 w-3" /> Completado
                    </span>
                  )}
                </div>
                <div className="mt-2 flex items-center gap-3">
                  <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-secondary/60">
                    <div
                      className="h-full rounded-full bg-primary transition-all"
                      style={{ width: `${prog.pct}%` }}
                    />
                  </div>
                  <span className="shrink-0 text-[11px] text-muted-foreground">
                    {prog.done}/{prog.total}
                  </span>
                </div>
              </div>
            </Link>
          );
        })}
      </div>

      {completedCount === 0 && (
        <div className="mt-6 rounded-xl border border-dashed border-border bg-card/40 p-6 text-center">
          <p className="text-sm text-muted-foreground">
            Aún no has completado lecciones. ¡Empieza ahora!
          </p>
          <Button asChild className="mt-3 bg-primary text-primary-foreground hover:opacity-90 glow-neon">
            <Link href="/dashboard">Ir a los cursos</Link>
          </Button>
        </div>
      )}
    </AppShell>
  );
}

function StatCard({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof Sparkles;
  label: string;
  value: string | number;
}) {
  return (
    <div className="rounded-2xl border border-border bg-card/70 p-5 backdrop-blur">
      <div className="flex items-center gap-2 text-xs uppercase tracking-wider text-muted-foreground">
        <Icon className="h-4 w-4 text-accent" /> {label}
      </div>
      <p className="mt-2 font-display text-3xl font-bold">{value}</p>
    </div>
  );
}
