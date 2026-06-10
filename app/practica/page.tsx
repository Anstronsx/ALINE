"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { CheckCircle2, Code2, Dices, Filter, Terminal, Zap } from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { useProgress } from "@/lib/progress";
import { COURSES, type Lesson } from "@/data/courses";
import { Button } from "@/components/ui/button";

type Challenge = {
  courseId: string;
  courseName: string;
  lesson: Extract<Lesson, { type: "code" }>;
};

const LANG_LABEL: Record<string, string> = {
  python: "Python",
  bash: "Bash",
  sql: "SQL",
  r: "R",
};

const LANG_COLOR: Record<string, string> = {
  python: "border-primary/30 bg-primary/5 text-primary",
  bash: "border-accent/30 bg-accent/5 text-accent",
  sql: "border-sky-300 bg-sky-50 text-sky-700 dark:border-sky-500/30 dark:bg-sky-500/10 dark:text-sky-300",
  r: "border-violet-300 bg-violet-50 text-violet-700 dark:border-violet-500/30 dark:bg-violet-500/10 dark:text-violet-300",
};

export default function PracticaPage() {
  const router = useRouter();
  const { isComplete } = useProgress();
  const [lang, setLang] = useState<string>("all");

  const challenges: Challenge[] = useMemo(() => {
    const list: Challenge[] = [];
    for (const c of COURSES) {
      for (const l of c.lessons) {
        if (l.type === "code") {
          list.push({ courseId: c.id, courseName: c.name, lesson: l });
        }
      }
    }
    return list;
  }, []);

  const languages = useMemo(
    () => Array.from(new Set(challenges.map((c) => c.lesson.language))),
    [challenges],
  );

  const filtered = challenges.filter((c) => lang === "all" || c.lesson.language === lang);

  const randomChallenge = () => {
    const pick = challenges[Math.floor(Math.random() * challenges.length)];
    router.push(`/course/${pick.courseId}/lesson/${pick.lesson.id}`);
  };

  return (
    <AppShell active="practica">
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <span className="grid h-12 w-12 place-items-center rounded-xl border border-accent/30 bg-accent/10 text-accent">
            <Terminal className="h-6 w-6" />
          </span>
          <div>
            <h1 className="font-display text-3xl font-bold">Práctica de código</h1>
            <p className="text-sm text-muted-foreground">
              Resuelve retos en consola estilo Mac. Compila, corrige y aprende.
            </p>
          </div>
        </div>
        <Button
          onClick={randomChallenge}
          className="bg-accent text-accent-foreground hover:opacity-90 glow-cyan"
        >
          <Dices className="mr-1.5 h-4 w-4" /> Reto aleatorio
        </Button>
      </div>

      {/* Filtros por lenguaje */}
      <div className="mb-6 flex flex-wrap items-center gap-2">
        <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
          <Filter className="h-3.5 w-3.5" /> Lenguaje:
        </span>
        <button
          onClick={() => setLang("all")}
          className={`rounded-lg border px-3 py-1.5 text-sm transition ${
            lang === "all"
              ? "border-primary bg-primary/15 text-primary"
              : "border-border bg-card/60 text-muted-foreground hover:text-foreground"
          }`}
        >
          Todos
        </button>
        {languages.map((l) => (
          <button
            key={l}
            onClick={() => setLang(l)}
            className={`rounded-lg border px-3 py-1.5 text-sm transition ${
              lang === l
                ? "border-primary bg-primary/15 text-primary"
                : "border-border bg-card/60 text-muted-foreground hover:text-foreground"
            }`}
          >
            {LANG_LABEL[l] ?? l}
          </button>
        ))}
      </div>

      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {filtered.map(({ courseId, courseName, lesson }) => {
          const done = isComplete(courseId, lesson.id);
          return (
            <article
              key={`${courseId}-${lesson.id}`}
              className="flex flex-col rounded-2xl border border-border bg-card/70 p-5 backdrop-blur transition hover:border-accent/40 hover:bg-card"
            >
              <div className="flex items-center justify-between">
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[10px] uppercase tracking-wider ${LANG_COLOR[lesson.language]}`}
                >
                  <Code2 className="h-3 w-3" /> {LANG_LABEL[lesson.language] ?? lesson.language}
                </span>
                {done ? (
                  <span className="inline-flex items-center gap-1 text-[11px] text-primary">
                    <CheckCircle2 className="h-3.5 w-3.5" /> Resuelto
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-[11px] text-muted-foreground">
                    <Zap className="h-3.5 w-3.5 text-accent" /> +{lesson.xp} XP
                  </span>
                )}
              </div>

              <h3 className="mt-4 font-display text-base font-semibold leading-snug">
                {lesson.title}
              </h3>
              <p className="mt-1 text-xs text-muted-foreground">{courseName}</p>
              <p className="mt-3 line-clamp-2 text-sm text-muted-foreground">{lesson.objective}</p>

              <Button
                asChild
                className="mt-auto w-full bg-primary text-primary-foreground hover:opacity-90 glow-neon"
                style={{ marginTop: "1.25rem" }}
              >
                <Link href={`/course/${courseId}/lesson/${lesson.id}`}>
                  <Terminal className="mr-1.5 h-4 w-4" /> {done ? "Repetir reto" : "Resolver reto"}
                </Link>
              </Button>
            </article>
          );
        })}
      </div>
    </AppShell>
  );
}
