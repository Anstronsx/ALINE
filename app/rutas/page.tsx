"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import {
  ArrowRight,
  BookOpenCheck,
  CheckCircle2,
  GraduationCap,
  Layers,
  Lock,
  Target,
} from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { useProgress } from "@/lib/progress";
import { COURSES } from "@/data/courses";
import { Button } from "@/components/ui/button";
import {
  PYTHON_MASTER_LEVELS,
  PYTHON_MASTER_OBJECTIVES,
  PYTHON_MASTER_TOTAL_COURSES,
  PYTHON_MASTER_TOTAL_HOURS,
  PYTHON_MASTER_TOTAL_PROJECTS,
} from "@/data/python-master-plan";

type Ruta = {
  id: string;
  name: string;
  description: string;
  level: "Principiante" | "Intermedio" | "Avanzado";
  steps: string[]; // course ids en orden
};

const RUTAS: Ruta[] = [
  {
    id: "fundamentos",
    name: "Fundamentos de bioinformática",
    description:
      "La base de todo: programación, línea de comandos, bases de datos e inglés científico.",
    level: "Principiante",
    steps: ["python", "shell", "sql", "english"],
  },
  {
    id: "genomica",
    name: "Analista de Genómica",
    description: "Del cero al ensamblaje y análisis de variantes genómicas.",
    level: "Intermedio",
    steps: ["python", "shell", "genomics"],
  },
  {
    id: "expresion",
    name: "Expresión génica & Single-cell",
    description: "Cuantifica RNA-Seq y análisis de célula única.",
    level: "Avanzado",
    steps: ["python", "genomics", "transcriptomics"],
  },
  {
    id: "omicas-mol",
    name: "Ómicas moleculares",
    description: "Proteínas y metabolitos mediante espectrometría de masas.",
    level: "Intermedio",
    steps: ["python", "proteomics", "metabolomics"],
  },
];

const LEVEL_COLOR: Record<Ruta["level"], string> = {
  Principiante: "text-primary border-primary/30 bg-primary/5",
  Intermedio: "text-accent border-accent/30 bg-accent/5",
  Avanzado: "text-amber-700 border-amber-300 bg-amber-50 dark:text-amber-400 dark:border-amber-500/30 dark:bg-amber-500/10",
};

export default function RutasPage() {
  const { courseProgress } = useProgress();

  return (
    <AppShell active="rutas">
      <div className="mb-8 flex items-center gap-3">
        <span className="grid h-12 w-12 place-items-center rounded-xl border border-accent/30 bg-accent/10 text-accent">
          <GraduationCap className="h-6 w-6" />
        </span>
        <div>
          <h1 className="font-display text-3xl font-bold">Rutas de aprendizaje</h1>
          <p className="text-sm text-muted-foreground">
            Secuencias guiadas de cursos para llegar a un objetivo concreto.
          </p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {RUTAS.map((ruta) => {
          const totalLessons = ruta.steps.reduce((acc, id) => {
            const c = COURSES.find((x) => x.id === id);
            return acc + (c?.lessons.length ?? 0);
          }, 0);
          const doneLessons = ruta.steps.reduce(
            (acc, id) => acc + courseProgress(id).done,
            0,
          );
          const pct = totalLessons === 0 ? 0 : Math.round((doneLessons / totalLessons) * 100);

          return (
            <article
              key={ruta.id}
              className="flex flex-col rounded-2xl border border-border bg-card/70 p-6 backdrop-blur"
            >
              <div className="flex items-start justify-between gap-3">
                <h2 className="font-display text-xl font-semibold">{ruta.name}</h2>
                <span
                  className={`shrink-0 rounded-full border px-2.5 py-0.5 text-[10px] uppercase tracking-wider ${LEVEL_COLOR[ruta.level]}`}
                >
                  {ruta.level}
                </span>
              </div>
              <p className="mt-2 text-sm text-muted-foreground">{ruta.description}</p>

              {/* Secuencia de cursos */}
              <div className="mt-5 flex flex-wrap items-center gap-2">
                {ruta.steps.map((id, i) => {
                  const c = COURSES.find((x) => x.id === id);
                  if (!c) return null;
                  const prog = courseProgress(id);
                  const complete = prog.total > 0 && prog.done === prog.total;
                  return (
                    <span key={id} className="flex items-center gap-2">
                      <Link
                        href={`/course/${id}`}
                        className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs transition hover:border-accent/50 ${
                          complete
                            ? "border-primary/50 bg-primary/10 text-primary"
                            : "border-border bg-background/40 text-foreground"
                        }`}
                      >
                        {complete && <CheckCircle2 className="h-3 w-3" />}
                        {c.short}
                      </Link>
                      {i < ruta.steps.length - 1 && (
                        <ArrowRight className="h-3.5 w-3.5 text-muted-foreground" />
                      )}
                    </span>
                  );
                })}
              </div>

              {/* Progreso global de la ruta */}
              <div className="mt-5">
                <div className="mb-1 flex items-center justify-between text-[11px] text-muted-foreground">
                  <span>
                    {doneLessons}/{totalLessons} lecciones
                  </span>
                  <span>{pct}%</span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-secondary/60">
                  <div
                    className="h-full rounded-full bg-accent transition-all"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>

              <Button
                asChild
                className="mt-5 w-full bg-primary text-primary-foreground hover:opacity-90 glow-neon"
              >
                <Link href={`/course/${ruta.steps[0]}`}>
                  {doneLessons > 0 ? "Continuar ruta" : "Empezar ruta"}
                  <ArrowRight className="ml-1.5 h-4 w-4" />
                </Link>
              </Button>
            </article>
          );
        })}
      </div>

      <p className="mt-6 flex items-center gap-2 text-xs text-muted-foreground">
        <Lock className="h-3 w-3" /> Los prerrequisitos son recomendaciones, no bloqueos: puedes
        explorar cualquier curso cuando quieras.
      </p>

      <section className="mt-10 rounded-2xl border border-border bg-card/70 p-6 backdrop-blur">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.25em] text-accent">Python 2026</p>
            <h2 className="mt-1 font-display text-2xl font-bold sm:text-3xl">
              Plan Maestro de Formación Python
            </h2>
            <p className="mt-2 max-w-3xl text-sm text-muted-foreground">
              Ruta profesional completa de cero a nivel enterprise, integrada al ecosistema actual
              de Aline y lista para generar cursos, evaluaciones y proyectos de forma progresiva.
            </p>
          </div>
          <Button asChild className="bg-primary text-primary-foreground hover:opacity-90 glow-neon">
            <Link href="/course/python">
              Comenzar por Python actual <ArrowRight className="ml-1.5 h-4 w-4" />
            </Link>
          </Button>
        </div>

        <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <SummaryPill icon={<Layers className="h-4 w-4" />} label="Niveles" value="13" />
          <SummaryPill
            icon={<BookOpenCheck className="h-4 w-4" />}
            label="Cursos"
            value={String(PYTHON_MASTER_TOTAL_COURSES)}
          />
          <SummaryPill
            icon={<Target className="h-4 w-4" />}
            label="Horas"
            value={String(PYTHON_MASTER_TOTAL_HOURS)}
          />
          <SummaryPill
            icon={<CheckCircle2 className="h-4 w-4" />}
            label="Proyectos"
            value={`${PYTHON_MASTER_TOTAL_PROJECTS}+`}
          />
        </div>

        <div className="mt-6">
          <p className="text-xs uppercase tracking-[0.25em] text-muted-foreground">
            Objetivo general
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            {PYTHON_MASTER_OBJECTIVES.map((item) => (
              <span
                key={item}
                className="rounded-full border border-border bg-background/60 px-3 py-1 text-xs text-foreground"
              >
                {item}
              </span>
            ))}
          </div>
        </div>
      </section>

      <section className="mt-6 space-y-4">
        {PYTHON_MASTER_LEVELS.map((level) => (
          <article
            key={level.id}
            className="rounded-2xl border border-border bg-card/70 p-5 backdrop-blur"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-display text-lg font-semibold">{level.title}</h3>
              <span className="rounded-full border border-primary/30 bg-primary/10 px-2.5 py-0.5 text-xs font-medium text-primary">
                {level.totalHours}h
              </span>
            </div>

            <div className="mt-4 grid gap-3 lg:grid-cols-2">
              {level.courses.map((course) => (
                <div key={course.id} className="rounded-xl border border-border bg-background/40 p-4">
                  <div className="flex items-start justify-between gap-3">
                    <p className="font-medium text-foreground">{course.title}</p>
                    <span className="rounded-md bg-secondary px-2 py-0.5 text-[11px] text-secondary-foreground">
                      {course.durationHours}h
                    </span>
                  </div>

                  {course.modules && course.modules.length > 0 && (
                    <p className="mt-2 text-xs text-muted-foreground">
                      <span className="font-medium text-foreground">Módulos:</span>{" "}
                      {course.modules.join(" · ")}
                    </p>
                  )}
                  {course.project && (
                    <p className="mt-1 text-xs text-muted-foreground">
                      <span className="font-medium text-foreground">Proyecto:</span> {course.project}
                    </p>
                  )}
                  {course.evaluation && (
                    <p className="mt-1 text-xs text-muted-foreground">
                      <span className="font-medium text-foreground">Evaluación:</span>{" "}
                      {course.evaluation}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </article>
        ))}
      </section>
    </AppShell>
  );
}

function SummaryPill({
  icon,
  label,
  value,
}: {
  icon: ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-xl border border-border bg-background/60 p-3">
      <div className="flex items-center gap-2 text-xs uppercase tracking-wider text-muted-foreground">
        <span className="text-primary">{icon}</span> {label}
      </div>
      <p className="mt-1 font-display text-2xl font-bold text-foreground">{value}</p>
    </div>
  );
}
