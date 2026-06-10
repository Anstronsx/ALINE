"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  Activity,
  Code2,
  Database,
  Dna,
  FlaskConical,
  Languages,
  Lock,
  Microscope,
  Search,
  Sparkles,
  Terminal,
} from "lucide-react";
import { useProgress } from "@/lib/progress";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { AppShell } from "@/components/app-shell";
import { COURSES } from "@/data/courses";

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

const FILTERS = [
  { label: "Todos", value: "all" },
  { label: "Python", value: "python" },
  { label: "Datos", value: "datos" },
  { label: "Shell", value: "shell" },
  { label: "Idioma", value: "idioma" },
  { label: "Ómicas", value: "omicas" },
];

export default function Dashboard() {
  const { courseProgress } = useProgress();
  const [filter, setFilter] = useState<string>("all");
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    return COURSES.filter((c) => {
      const matchesFilter = filter === "all" || c.category === filter;
      const q = query.trim().toLowerCase();
      const matchesQuery =
        !q ||
        c.name.toLowerCase().includes(q) ||
        c.tagline.toLowerCase().includes(q) ||
        c.short.toLowerCase().includes(q);
      return matchesFilter && matchesQuery;
    });
  }, [filter, query]);

  return (
    <AppShell active="cursos">
      {/* Banner azul marino */}
      <section className="relative overflow-hidden rounded-2xl bg-[#081A33] p-8 text-white">
        <div
          className="pointer-events-none absolute inset-0 opacity-70"
          aria-hidden
          style={{
            background:
              "radial-gradient(700px 320px at 88% 15%, rgba(94,135,199,0.35), transparent 60%), radial-gradient(500px 300px at 10% 100%, rgba(46,95,169,0.30), transparent 60%)",
          }}
        />
        <div className="relative flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full bg-emerald-400/15 px-3 py-1 text-xs font-medium text-emerald-300">
              <Sparkles className="h-3.5 w-3.5" /> Aprendizaje práctico
            </span>
            <h1 className="mt-4 font-display text-3xl font-bold sm:text-4xl">Cursos</h1>
            <p className="mt-3 text-sm leading-relaxed text-slate-300 sm:text-base">
              Es hora de arremangarse: se aprende mejor haciendo. Todos nuestros cursos son
              interactivos y combinan vídeos cortos con ejercicios prácticos de bioinformática y
              ciencia de datos.
            </p>
          </div>
          <div className="hidden md:block">
            <div className="relative grid h-28 w-28 place-items-center rounded-full border border-white/15 bg-white/5">
              <Dna className="h-12 w-12 text-sky-300" />
            </div>
          </div>
        </div>
      </section>

      {/* Filtros tipo chips */}
      <div className="mt-6 flex flex-wrap items-center gap-2">
        {FILTERS.map((f) => {
          const active = filter === f.value;
          return (
            <button
              key={f.value}
              onClick={() => setFilter(f.value)}
              className={`rounded-md px-3.5 py-1.5 text-sm font-medium transition ${
                active
                  ? "bg-foreground text-background"
                  : "bg-secondary text-secondary-foreground hover:bg-[#d7e0ee] dark:hover:bg-[#24395a]"
              }`}
            >
              {f.label}
            </button>
          );
        })}
      </div>

      <div className="mt-5 flex flex-col items-center justify-between gap-3 sm:flex-row">
        <p className="text-sm font-medium text-muted-foreground">
          {filtered.length} {filtered.length === 1 ? "curso" : "cursos"}
        </p>
        <div className="relative w-full sm:max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar cursos…"
            className="bg-card pl-9"
          />
        </div>
      </div>

      {/* Grid de cursos */}
      <div className="mt-6 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {filtered.map((c) => {
          const Icon = ICONS[c.icon];
          const hasPrereqs = c.prerequisites.length > 0;
          const prog = courseProgress(c.id);
          const hours = Math.max(2, Math.round(c.lessons.length * 0.8));
          return (
            <article
              key={c.id}
              className="group flex flex-col rounded-xl border border-border bg-card p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
            >
              <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                Curso
              </p>
              <div className="mt-1 flex items-start justify-between gap-3">
                <h3 className="font-display text-lg font-semibold leading-snug text-foreground">
                  {c.name}
                </h3>
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-secondary text-primary">
                  <Icon className="h-5 w-5" />
                </span>
              </div>

              <span className="mt-2 inline-flex w-fit items-center gap-1.5 text-xs font-medium text-foreground">
                <span className="h-2 w-2 rounded-sm bg-emerald-500" /> Básico
              </span>

              <p className="mt-3 line-clamp-3 flex-1 text-sm leading-relaxed text-muted-foreground">
                {c.tagline}
              </p>

              {hasPrereqs && (
                <div className="mt-3 inline-flex w-fit items-center gap-1.5 rounded-md bg-secondary px-2 py-1 text-[11px] text-accent">
                  <Lock className="h-3 w-3" />
                  Antes:{" "}
                  {c.prerequisites
                    .map((id) => COURSES.find((x) => x.id === id)?.short ?? id)
                    .join(" · ")}
                </div>
              )}

              {/* Progreso */}
              <div className="mt-4">
                <div className="mb-1 flex items-center justify-between text-[11px] text-muted-foreground">
                  <span>
                    {prog.done}/{prog.total} lecciones
                  </span>
                  <span>{prog.pct}%</span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-secondary">
                  <div
                    className="h-full rounded-full bg-primary transition-all"
                    style={{ width: `${prog.pct}%` }}
                  />
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-border pt-4">
                <span className="text-xs text-muted-foreground">{hours} h</span>
                <Button
                  asChild
                  size="sm"
                  variant={prog.done > 0 ? "default" : "outline"}
                  className={
                    prog.done > 0
                      ? "bg-primary text-primary-foreground hover:opacity-90"
                      : "border-primary/40 text-primary hover:bg-secondary"
                  }
                >
                  <Link href={`/course/${c.id}`}>{prog.done > 0 ? "Continuar" : "Empezar"}</Link>
                </Button>
              </div>
            </article>
          );
        })}
      </div>
    </AppShell>
  );
}
