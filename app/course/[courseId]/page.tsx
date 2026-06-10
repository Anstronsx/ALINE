"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Code2,
  Database,
  Dna,
  FlaskConical,
  Languages,
  Lock,
  Microscope,
  Puzzle,
  Sparkles,
  Terminal,
  Type,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/theme-toggle";
import { useProgress } from "@/lib/progress";
import { COURSES, findCourse, type Lesson } from "@/data/courses";

const ICONS = {
  code: Code2,
  database: Database,
  languages: Languages,
  terminal: Terminal,
  dna: Dna,
  microscope: Microscope,
  activity: Sparkles,
  flask: FlaskConical,
} as const;

const TYPE_META: Record<Lesson["type"], { label: string; icon: typeof Code2 }> = {
  theory: { label: "Teoría", icon: BookOpen },
  match: { label: "Unir con líneas", icon: Type },
  fill: { label: "Completar", icon: Type },
  puzzle: { label: "Rompecabezas", icon: Puzzle },
  code: { label: "Código en consola", icon: Terminal },
};

export default function CoursePage() {
  const { courseId } = useParams<{ courseId: string }>();
  const { isComplete } = useProgress();
  const course = findCourse(courseId);

  if (!course) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-3">
        <p className="text-muted-foreground">Curso no encontrado.</p>
        <Button asChild>
          <Link href="/dashboard">Volver</Link>
        </Button>
      </div>
    );
  }

  const Icon = ICONS[course.icon];
  const prereqs = course.prerequisites
    .map((id) => COURSES.find((c) => c.id === id))
    .filter(Boolean);

  return (
    <main className="relative min-h-screen">
      <div className="absolute inset-0 bg-grid opacity-20" aria-hidden />
      <div className="relative mx-auto max-w-5xl px-6 py-8">
        <div className="flex items-center justify-between">
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-accent"
          >
            <ArrowLeft className="h-4 w-4" /> Cursos
          </Link>
          <div className="flex items-center gap-3">
            <ThemeToggle />
            <Link href="/">
              <span className="font-logo text-base text-primary">ALINE</span>
            </Link>
          </div>
        </div>

        <header className="mt-6 flex flex-col gap-4 rounded-2xl border border-border bg-card/70 p-6 backdrop-blur md:flex-row md:items-center">
          <div className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl border border-accent/30 bg-accent/10 text-accent">
            <Icon className="h-8 w-8" />
          </div>
          <div className="flex-1">
            <p className="text-xs uppercase tracking-[0.3em] text-accent">Curso</p>
            <h1 className="font-display text-2xl font-bold sm:text-3xl">{course.name}</h1>
            <p className="mt-2 text-sm text-muted-foreground">{course.intro}</p>
          </div>
        </header>

        {prereqs.length > 0 && (
          <div className="mt-4 flex items-start gap-3 rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm dark:border-amber-500/30 dark:bg-amber-500/10">
            <Lock className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
            <div>
              <p className="font-semibold text-amber-700 dark:text-amber-400">Aviso de prerrequisitos</p>
              <p className="mt-1 text-muted-foreground">
                Para sacarle provecho a este curso te recomendamos completar primero:{" "}
                {prereqs.map((p, i) => (
                  <span key={p!.id}>
                    <Link
                      href={`/course/${p!.id}`}
                      className="text-amber-700 underline-offset-2 hover:underline dark:text-amber-400"
                    >
                      {p!.name}
                    </Link>
                    {i < prereqs.length - 1 ? ", " : "."}
                  </span>
                ))}{" "}
                Todo está conectado: la ciencia de datos genómicos aplica programación y datos a la
                biología.
              </p>
            </div>
          </div>
        )}

        <section className="mt-6">
          <p className="mb-3 text-xs uppercase tracking-[0.25em] text-muted-foreground">
            {course.lessons.length} lecciones · desde Nivel 0
          </p>
          <ol className="space-y-3">
            {course.lessons.map((lesson, idx) => {
              const Meta = TYPE_META[lesson.type];
              const done = isComplete(course.id, lesson.id);
              const prev = idx > 0 ? course.lessons[idx - 1] : null;
              const unlocked = idx === 0 || (prev ? isComplete(course.id, prev.id) : false);
              return (
                <li key={lesson.id}>
                  <div
                    className={`group flex items-center gap-4 rounded-xl border p-4 transition ${
                      !unlocked
                        ? "cursor-not-allowed border-border/60 bg-card/40 opacity-60"
                        : done
                          ? "border-primary/40 bg-primary/5 hover:border-primary/60 hover:bg-card"
                          : "border-border bg-card/60 hover:border-primary/50 hover:bg-card"
                    }`}
                  >
                    <div
                      className={`grid h-12 w-12 shrink-0 place-items-center rounded-xl border font-display text-lg font-bold ${
                        done
                          ? "border-primary/60 bg-primary/20 text-primary"
                          : "border-primary/30 bg-primary/10 text-primary"
                      }`}
                    >
                      {done ? <CheckCircle2 className="h-6 w-6" /> : lesson.level}
                    </div>
                    <div className="flex-1">
                      <p className="font-display text-base font-semibold">{lesson.title}</p>
                      <p className="mt-0.5 line-clamp-1 text-xs text-muted-foreground">
                        {lesson.objective}
                      </p>
                      <div className="mt-2 flex items-center gap-3 text-[11px]">
                        <span className="inline-flex items-center gap-1 rounded-full bg-accent/10 px-2 py-0.5 text-accent">
                          <Meta.icon className="h-3 w-3" /> {Meta.label}
                        </span>
                        <span className="text-muted-foreground">+{lesson.xp} XP</span>
                        {done && <span className="text-primary">✓ Completada</span>}
                        {!done && !unlocked && (
                          <span className="inline-flex items-center gap-1 text-amber-600 dark:text-amber-400">
                            <Lock className="h-3 w-3" /> Se abre al completar la anterior
                          </span>
                        )}
                      </div>
                    </div>
                    {unlocked ? (
                      <Link
                        href={`/course/${course.id}/lesson/${lesson.id}`}
                        className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-muted-foreground transition hover:bg-secondary hover:text-primary"
                      >
                        <ArrowRight className="h-5 w-5 transition group-hover:translate-x-1" />
                      </Link>
                    ) : (
                      <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-muted-foreground">
                        <Lock className="h-4 w-4" />
                      </span>
                    )}
                  </div>
                </li>
              );
            })}
          </ol>
        </section>
      </div>
    </main>
  );
}

