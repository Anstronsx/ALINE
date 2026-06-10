"use client";

import Link from "next/link";
import { useRouter, useParams } from "next/navigation";
import { useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Lightbulb,
  Loader2,
  Play,
  RotateCcw,
  Terminal,
  Trophy,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/lib/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { useProgress } from "@/lib/progress";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/theme-toggle";
import { useGame } from "@/lib/game";
import { GameHud } from "@/components/game-hud";
import { findLesson, type Lesson } from "@/data/courses";
import { AiMentor } from "@/components/ai-mentor";

// Energía que cuesta revelar la solución manualmente.
const SOLUTION_ENERGY_COST = 10;

type RevealResult = { ok: true } | { ok: false; reason: string };

// Cursos de programación: sus ejercicios de completar/ordenar usan terminal Mac.
const TERMINAL_LANG: Record<string, "python" | "bash" | "sql"> = {
  python: "python",
  shell: "bash",
  sql: "sql",
  genomics: "bash",
  transcriptomics: "python",
};

type TermLang = "python" | "bash" | "sql" | "r";

function terminalLabel(language: TermLang) {
  return language === "python"
    ? "python3 — notebook.ipynb"
    : language === "sql"
      ? "psql — genomics.db"
      : language === "r"
        ? "R — session"
        : "bash — ~/lab";
}

function MacBar({ language }: { language: TermLang }) {
  return (
    <div className="flex items-center justify-between border-b border-white/10 bg-[#0A1020] px-4 py-2.5">
      <div className="flex items-center gap-2">
        <span className="h-3 w-3 rounded-full bg-[#FF5F56]" />
        <span className="h-3 w-3 rounded-full bg-[#FFBD2E]" />
        <span className="h-3 w-3 rounded-full bg-[#27C93F]" />
      </div>
      <div className="flex items-center gap-2 text-xs text-slate-400">
        <Terminal className="h-3.5 w-3.5 text-sky-400" />
        <span className="font-mono">{terminalLabel(language)}</span>
      </div>
      <span className="w-12" />
    </div>
  );
}

export default function LessonPage() {
  const { courseId, lessonId } = useParams<{ courseId: string; lessonId: string }>();
  const router = useRouter();
  const { user } = useAuth();
  const { complete } = useProgress();
  const game = useGame();
  const data = useMemo(() => findLesson(courseId, lessonId), [courseId, lessonId]);

  if (!data) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-3">
        <p className="text-muted-foreground">Lección no encontrada.</p>
        <Link href="/dashboard">
          <Button>Volver</Button>
        </Link>
      </div>
    );
  }

  const { course, lesson } = data;
  const idx = course.lessons.findIndex((l) => l.id === lesson.id);
  const next = course.lessons[idx + 1];

  const onComplete = async () => {
    const awardedXp = game.applyXpBonus(lesson.xp);
    complete(course.id, lesson.id, awardedXp);
    if (user) await rewardUser(user.id, awardedXp);
    toast.success(`+${awardedXp} XP`);
    if (next) {
      router.push(`/course/${course.id}/lesson/${next.id}`);
    } else {
      toast.success(`¡Curso "${course.name}" completado!`);
      router.push(`/course/${course.id}`);
    }
  };

  // ¿Es un ejercicio relacionado con código? → layout dividido con terminal Mac.
  const termLang = TERMINAL_LANG[course.id];
  const isTerminalLesson =
    lesson.type === "code" ||
    lesson.type === "fill" ||
    ((lesson.type === "puzzle") && termLang !== undefined);

  const handleMistake = () => {
    const out = game.registerMistake();
    if (out.protectedByShield) {
      toast.message("Escudo activo: no perdiste corazón.");
      return true;
    }
    if (out.heartsLeft <= 0) {
      toast.error("Te quedaste sin corazones. Recarga en la tienda o usa energía.");
      return false;
    }
    toast.error(`Fallaste el intento. Corazones restantes: ${out.heartsLeft}/10`);
    return true;
  };

  // Ver la solución cuesta energía.
  const handleRevealSolution = (): RevealResult => {
    const r = game.spendEnergy(SOLUTION_ENERGY_COST);
    if (r.ok) toast.message(`−${SOLUTION_ENERGY_COST} ⚡ por ver la solución.`);
    return r;
  };

  // ---- Layout dividido (problema izquierda · terminal Mac derecha) ----
  if (isTerminalLesson) {
    const lang = lesson.type === "code" ? lesson.language : termLang!;
    return (
      <main className="relative min-h-screen">
        <div className="absolute inset-0 bg-grid opacity-15" aria-hidden />
        <div className="relative mx-auto max-w-7xl px-4 py-5 lg:px-6">
          <div className="flex items-center justify-between">
            <Link
              href={`/course/${course.id}`}
              className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-accent"
            >
              <ArrowLeft className="h-4 w-4" /> {course.name}
            </Link>
            <div className="flex items-center gap-3">
              <ThemeToggle />
              <div className="flex items-center gap-2 rounded-full border border-primary/30 bg-primary/5 px-3 py-1 text-sm font-semibold text-primary">
                <Trophy className="h-4 w-4" /> +{lesson.xp} XP
              </div>
            </div>
          </div>

          <GameHud className="mt-4" />

          <div className="mt-5 grid gap-5 lg:grid-cols-2">
            <ProblemPanel
              level={lesson.level}
              title={lesson.title}
              narrative={lesson.narrative}
              objective={lesson.objective}
              hint={lesson.type === "code" ? lesson.fallbackHint : undefined}
              kind={
                lesson.type === "code"
                  ? "Escribe el código"
                  : lesson.type === "fill"
                    ? "Completa la sintaxis"
                    : "Ordena el código"
              }
            />

            {lesson.type === "code" && (
              <CodeConsole
                starter={lesson.starterCode}
                language={lesson.language}
                pattern={lesson.expectedPattern}
                hint={lesson.fallbackHint}
                solution={lesson.solution}
                hearts={game.state.hearts}
                onMistake={handleMistake}
                onUseFullHelp={() => game.useAid("full_help")}
                onRevealSolution={handleRevealSolution}
                onSolved={onComplete}
              />
            )}
            {lesson.type === "fill" && (
              <FillConsole
                prompt={lesson.prompt}
                answers={lesson.answers}
                language={lang ?? "bash"}
                hearts={game.state.hearts}
                onMistake={handleMistake}
                onUseFullHelp={() => game.useAid("full_help")}
                onRevealSolution={handleRevealSolution}
                onSolved={onComplete}
              />
            )}
            {lesson.type === "puzzle" && (
              <PuzzleConsole
                blocks={lesson.blocks}
                language={lang ?? "bash"}
                hearts={game.state.hearts}
                onMistake={handleMistake}
                onUseFullHelp={() => game.useAid("full_help")}
                onRevealSolution={handleRevealSolution}
                onSolved={onComplete}
              />
            )}
          </div>
        </div>

        <AiMentor
          context={{
            missionTitle: lesson.title,
            narrative: lesson.narrative,
            objective: lesson.objective,
            language: lang === "python" ? "python" : "bash",
            userCode: "",
          }}
        />
      </main>
    );
  }

  // ---- Layout centrado para teoría / match (y fill/puzzle no-código) ----
  return (
    <main className="relative min-h-screen">
      <div className="absolute inset-0 bg-grid opacity-15" aria-hidden />
      <div className="relative mx-auto max-w-4xl px-6 py-6">
        <div className="flex items-center justify-between">
          <Link
            href={`/course/${course.id}`}
            className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-accent"
          >
            <ArrowLeft className="h-4 w-4" /> {course.name}
          </Link>
          <div className="flex items-center gap-2">
            <ThemeToggle />
          </div>
        </div>

        <GameHud className="mt-4" />

        <header className="mt-4 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-accent">Nivel {lesson.level}</p>
            <h1 className="mt-1 font-display text-2xl font-bold sm:text-3xl">{lesson.title}</h1>
            <p className="mt-1 text-sm text-muted-foreground">{lesson.narrative}</p>
          </div>
          <div className="flex items-center gap-2 rounded-full border border-primary/30 bg-primary/5 px-3 py-1 text-sm font-semibold text-primary">
            <Trophy className="h-4 w-4" /> +{lesson.xp} XP
          </div>
        </header>

        <div className="mt-5 rounded-lg border border-accent/30 bg-accent/5 p-3 text-sm">
          <span className="text-xs uppercase tracking-wider text-accent">Objetivo</span>
          <p className="mt-1">{lesson.objective}</p>
        </div>

        <section className="mt-6">
          <LessonRenderer lesson={lesson} onSolved={onComplete} />
        </section>
      </div>
    </main>
  );
}

// ===================== PANEL DE PROBLEMA (izquierda) =====================
function ProblemPanel({
  level,
  title,
  narrative,
  objective,
  hint,
  kind,
}: {
  level: number;
  title: string;
  narrative: string;
  objective: string;
  hint?: string;
  kind: string;
}) {
  return (
    <div className="flex flex-col gap-4">
      <div className="rounded-2xl border border-border bg-card/70 p-6 backdrop-blur">
        <div className="flex items-center justify-between">
          <p className="text-xs uppercase tracking-[0.3em] text-accent">Nivel {level}</p>
          <span className="rounded-full border border-border bg-secondary/40 px-2.5 py-0.5 text-[10px] uppercase tracking-wider text-muted-foreground">
            {kind}
          </span>
        </div>
        <h1 className="mt-2 font-display text-2xl font-bold">{title}</h1>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{narrative}</p>

        <div className="mt-5 rounded-lg border border-accent/30 bg-accent/5 p-3 text-sm">
          <span className="text-xs uppercase tracking-wider text-accent">Tu tarea</span>
          <p className="mt-1 leading-relaxed">{objective}</p>
        </div>

        {hint && (
          <div className="mt-4 flex items-start gap-2 rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm dark:border-amber-500/30 dark:bg-amber-500/10">
            <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
            <p className="text-muted-foreground">
              <span className="font-semibold text-amber-600 dark:text-amber-400">Pista:</span> {hint}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

// ===================== CONSOLA DE CÓDIGO TIPO MAC (derecha) =====================
function CodeConsole({
  starter,
  language,
  pattern,
  hint,
  solution,
  hearts,
  onMistake,
  onUseFullHelp,
  onRevealSolution,
  onSolved,
}: {
  starter: string;
  language: "python" | "bash" | "sql" | "r";
  pattern: string;
  hint: string;
  solution: string;
  hearts: number;
  onMistake: () => boolean;
  onUseFullHelp: () => { ok: true } | { ok: false; reason: string };
  onRevealSolution: () => RevealResult;
  onSolved: () => void;
}) {
  const [code, setCode] = useState(starter);
  const [state, setState] = useState<"idle" | "run" | "ok" | "err">("idle");
  const [showSolution, setShowSolution] = useState(false);
  // Tras un fallo la solución queda desbloqueada (ya pagaste con un corazón).
  const [solutionUnlocked, setSolutionUnlocked] = useState(false);

  const toggleSolution = () => {
    if (showSolution) return setShowSolution(false);
    if (!solutionUnlocked) {
      const r = onRevealSolution();
      if (!r.ok) return toast.error(r.reason);
      setSolutionUnlocked(true);
    }
    setShowSolution(true);
  };

  const run = async () => {
    if (hearts <= 0) {
      toast.error("Sin corazones. Recarga en Tienda o usa energía.");
      return;
    }
    setState("run");
    await new Promise((r) => setTimeout(r, 500));
    const ok = new RegExp(pattern, "i").test(code);
    if (ok) {
      setState("ok");
    } else {
      onMistake();
      setState("err");
      setSolutionUnlocked(true);
      setShowSolution(true);
    }
  };

  const label =
    language === "python"
      ? "python3 — notebook.ipynb"
      : language === "sql"
        ? "psql — genomics.db"
        : language === "r"
          ? "R — session"
          : "bash — ~/lab";

  return (
    <div className="flex flex-col gap-4">
      {/* Editor estilo Mac */}
      <div className="flex flex-col overflow-hidden rounded-2xl border border-border bg-[#04070F] shadow-2xl">
        <div className="flex items-center justify-between border-b border-white/10 bg-[#0A1020] px-4 py-2.5">
          <div className="flex items-center gap-2">
            <span className="h-3 w-3 rounded-full bg-[#FF5F56]" />
            <span className="h-3 w-3 rounded-full bg-[#FFBD2E]" />
            <span className="h-3 w-3 rounded-full bg-[#27C93F]" />
          </div>
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <Terminal className="h-3.5 w-3.5 text-sky-400" />
            <span className="font-mono">{label}</span>
          </div>
          <span className="w-12" />
        </div>

        <div className="relative flex">
          {/* Números de línea */}
          <div
            aria-hidden
            className="select-none border-r border-white/5 px-3 py-4 text-right font-mono text-xs leading-6 text-slate-500"
          >
            {code.split("\n").map((_, i) => (
              <div key={i}>{i + 1}</div>
            ))}
          </div>
          <textarea
            value={code}
            onChange={(e) => {
              setCode(e.target.value);
              if (state !== "idle") setState("idle");
            }}
            spellCheck={false}
            className="min-h-[240px] flex-1 resize-none bg-transparent p-4 font-mono text-sm leading-6 text-[#E6F1FF] outline-none"
          />
        </div>

        {/* Salida de la consola */}
        <div className="border-t border-white/10 bg-black/40 px-4 py-3 font-mono text-xs">
          {state === "idle" && (
            <p className="text-slate-400">
              <span className="text-emerald-400">➜</span> Escribe tu solución y pulsa{" "}
              <span className="text-sky-300">Compilar</span>.
            </p>
          )}
          {state === "run" && (
            <p className="flex items-center gap-2 text-sky-300">
              <Loader2 className="h-3.5 w-3.5 animate-spin" /> Compilando y ejecutando…
            </p>
          )}
          {state === "err" && (
            <div className="space-y-1 text-red-400">
              <p className="flex items-center gap-2">
                <XCircle className="h-3.5 w-3.5" /> Error: la salida no coincide con lo esperado.
              </p>
              <p className="text-slate-400">
                <span className="text-yellow-300">hint:</span> {hint}
              </p>
              <p className="text-slate-300">
                <span className="text-sky-300">respuesta:</span> revisa la solución mostrada abajo.
              </p>
            </div>
          )}
          {state === "ok" && (
            <p className="flex items-center gap-2 text-emerald-400">
              <CheckCircle2 className="h-3.5 w-3.5" /> ✓ Compilación correcta. ¡Bien hecho!
            </p>
          )}
        </div>

        {/* Controles */}
        <div className="flex items-center justify-between gap-2 border-t border-white/10 bg-[#0A1020] px-3 py-2.5">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setCode(starter);
              setState("idle");
            }}
            className="text-slate-400 hover:bg-white/10 hover:text-white"
          >
            <RotateCcw className="mr-1.5 h-4 w-4" /> Reset
          </Button>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                const r = onUseFullHelp();
                if (!r.ok) return toast.error(r.reason);
                setCode(solution);
                setState("ok");
                toast.success("Ayuda completa aplicada.");
              }}
              className="border-white/20 bg-transparent text-slate-200 hover:bg-white/10"
            >
              Ayuda completa
            </Button>
            {state === "ok" ? (
              <Button
                onClick={onSolved}
                className="bg-primary text-primary-foreground hover:opacity-90 glow-neon"
              >
                Continuar <ArrowRight className="ml-1.5 h-4 w-4" />
              </Button>
            ) : (
              <Button
                onClick={run}
                disabled={state === "run"}
                className="bg-primary text-primary-foreground hover:opacity-90 glow-neon"
              >
                {state === "run" ? (
                  <Loader2 className="mr-1.5 h-4 w-4 animate-spin" />
                ) : (
                  <Play className="mr-1.5 h-4 w-4" />
                )}
                Compilar
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* Ver solución */}
      <div className="rounded-2xl border border-border bg-card/70 p-4 backdrop-blur">
        <button
          onClick={toggleSolution}
          className="flex w-full items-center justify-between text-sm font-medium text-muted-foreground hover:text-foreground"
        >
          <span className="flex items-center gap-2">
            {showSolution ? (
              <EyeOff className="h-4 w-4 text-accent" />
            ) : (
              <Eye className="h-4 w-4 text-accent" />
            )}
            {showSolution
              ? "Ocultar solución"
              : solutionUnlocked
                ? "Ver solución"
                : `Ver solución (−${SOLUTION_ENERGY_COST} ⚡)`}
          </span>
          <span className="text-xs text-muted-foreground/70">
            {showSolution ? "" : "Inténtalo tú primero"}
          </span>
        </button>
        {showSolution && (
          <div className="mt-3 overflow-hidden rounded-lg border border-white/10 bg-[#04070F]">
            <div className="flex items-center justify-between border-b border-white/10 px-3 py-1.5 text-[10px] uppercase tracking-wider text-slate-400">
              <span>Solución de referencia</span>
              <button
                onClick={() => {
                  setCode(solution);
                  setShowSolution(false);
                  setState("idle");
                  toast.success("Solución copiada al editor");
                }}
                className="text-sky-300 hover:underline"
              >
                Usar en el editor
              </button>
            </div>
            <pre className="overflow-x-auto p-3 font-mono text-xs leading-6 text-sky-200">
              {solution}
            </pre>
          </div>
        )}
      </div>
    </div>
  );
}

// ===================== COMPLETAR SINTAXIS EN TERMINAL MAC =====================
function FillConsole({
  prompt,
  answers,
  language,
  hearts,
  onMistake,
  onUseFullHelp,
  onRevealSolution,
  onSolved,
}: {
  prompt: string;
  answers: string[];
  language: TermLang;
  hearts: number;
  onMistake: () => boolean;
  onUseFullHelp: () => { ok: true } | { ok: false; reason: string };
  onRevealSolution: () => RevealResult;
  onSolved: () => void;
}) {
  const [value, setValue] = useState("");
  const [state, setState] = useState<"idle" | "run" | "ok" | "err">("idle");
  const [showSolution, setShowSolution] = useState(false);
  const [solutionUnlocked, setSolutionUnlocked] = useState(false);
  const parts = prompt.split("___");
  const solved = prompt.replace("___", answers[0] ?? "");

  const toggleSolution = () => {
    if (showSolution) return setShowSolution(false);
    if (!solutionUnlocked) {
      const r = onRevealSolution();
      if (!r.ok) return toast.error(r.reason);
      setSolutionUnlocked(true);
    }
    setShowSolution(true);
  };

  const verify = async () => {
    if (hearts <= 0) {
      toast.error("Sin corazones. Recarga en Tienda o usa energía.");
      return;
    }
    setState("run");
    await new Promise((r) => setTimeout(r, 450));
    const ok = answers.some((a) => a.toLowerCase().trim() === value.toLowerCase().trim());
    if (ok) {
      setState("ok");
    } else {
      onMistake();
      setState("err");
      setSolutionUnlocked(true);
      setShowSolution(true);
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col overflow-hidden rounded-2xl border border-border bg-[#04070F] shadow-2xl">
        <MacBar language={language} />

        {/* Editor con el hueco a completar */}
        <div className="relative flex">
          <div
            aria-hidden
            className="select-none border-r border-white/5 px-3 py-4 text-right font-mono text-xs leading-6 text-slate-500"
          >
            {prompt.split("\n").map((_, i) => (
              <div key={i}>{i + 1}</div>
            ))}
          </div>
          <pre className="min-h-[200px] flex-1 whitespace-pre-wrap p-4 font-mono text-sm leading-6 text-[#E6F1FF]">
            {parts[0]}
            <input
              autoFocus
              value={value}
              onChange={(e) => {
                setValue(e.target.value);
                if (state !== "idle") setState("idle");
              }}
              onKeyDown={(e) => e.key === "Enter" && verify()}
              spellCheck={false}
              className="mx-1 inline-block w-32 rounded border-b-2 border-sky-400 bg-sky-400/10 px-1 font-mono text-sky-300 outline-none focus:border-sky-300"
              placeholder="____"
            />
            {parts[1]}
          </pre>
        </div>

        {/* Salida */}
        <div className="border-t border-white/10 bg-black/40 px-4 py-3 font-mono text-xs">
          {state === "idle" && (
            <p className="text-slate-400">
              <span className="text-emerald-400">➜</span> Completa el hueco y pulsa{" "}
              <span className="text-sky-300">Ejecutar</span>.
            </p>
          )}
          {state === "run" && (
            <p className="flex items-center gap-2 text-sky-300">
              <Loader2 className="h-3.5 w-3.5 animate-spin" /> Ejecutando…
            </p>
          )}
          {state === "err" && (
            <div className="space-y-1 text-red-400">
              <p className="flex items-center gap-2">
                <XCircle className="h-3.5 w-3.5" /> Error: esa no es la palabra correcta. Intenta otra.
              </p>
              <p className="text-slate-300">
                <span className="text-sky-300">respuesta:</span> {answers[0]}
              </p>
            </div>
          )}
          {state === "ok" && (
            <div className="space-y-1 text-emerald-400">
              <p className="text-slate-400">
                <span className="text-emerald-400">➜</span> {value}
              </p>
              <p className="flex items-center gap-2">
                <CheckCircle2 className="h-3.5 w-3.5" /> ✓ Sintaxis correcta. ¡Bien hecho!
              </p>
            </div>
          )}
        </div>

        {/* Controles */}
        <div className="flex items-center justify-between gap-2 border-t border-white/10 bg-[#0A1020] px-3 py-2.5">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setValue("");
              setState("idle");
            }}
            className="text-slate-400 hover:bg-white/10 hover:text-white"
          >
            <RotateCcw className="mr-1.5 h-4 w-4" /> Reset
          </Button>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                const r = onUseFullHelp();
                if (!r.ok) return toast.error(r.reason);
                setValue(answers[0] ?? "");
                setState("ok");
                toast.success("Ayuda completa aplicada.");
              }}
              className="border-white/20 bg-transparent text-slate-200 hover:bg-white/10"
            >
              Ayuda completa
            </Button>
            {state === "ok" ? (
              <Button onClick={onSolved} className="bg-primary text-primary-foreground hover:opacity-90 glow-neon">
                Continuar <ArrowRight className="ml-1.5 h-4 w-4" />
              </Button>
            ) : (
              <Button
                onClick={verify}
                disabled={state === "run"}
                className="bg-primary text-primary-foreground hover:opacity-90 glow-neon"
              >
                {state === "run" ? (
                  <Loader2 className="mr-1.5 h-4 w-4 animate-spin" />
                ) : (
                  <Play className="mr-1.5 h-4 w-4" />
                )}
                Ejecutar
              </Button>
            )}
          </div>
        </div>
      </div>

      <SolutionPanel
        open={showSolution}
        unlocked={solutionUnlocked}
        onToggle={toggleSolution}
        solution={solved}
      />
    </div>
  );
}

// ===================== ORDENAR CÓDIGO EN TERMINAL MAC =====================
function PuzzleConsole({
  blocks,
  language,
  hearts,
  onMistake,
  onUseFullHelp,
  onRevealSolution,
  onSolved,
}: {
  blocks: string[];
  language: TermLang;
  hearts: number;
  onMistake: () => boolean;
  onUseFullHelp: () => { ok: true } | { ok: false; reason: string };
  onRevealSolution: () => RevealResult;
  onSolved: () => void;
}) {
  const [order, setOrder] = useState<number[]>(() => shuffle(blocks.map((_, i) => i)));
  const [state, setState] = useState<"idle" | "run" | "ok" | "err">("idle");
  const [showSolution, setShowSolution] = useState(false);
  const [solutionUnlocked, setSolutionUnlocked] = useState(false);

  const toggleSolution = () => {
    if (showSolution) return setShowSolution(false);
    if (!solutionUnlocked) {
      const r = onRevealSolution();
      if (!r.ok) return toast.error(r.reason);
      setSolutionUnlocked(true);
    }
    setShowSolution(true);
  };

  const move = (i: number, dir: -1 | 1) => {
    const j = i + dir;
    if (j < 0 || j >= order.length) return;
    const next = [...order];
    [next[i], next[j]] = [next[j], next[i]];
    setOrder(next);
    setState("idle");
  };

  const verify = async () => {
    if (hearts <= 0) {
      toast.error("Sin corazones. Recarga en Tienda o usa energía.");
      return;
    }
    setState("run");
    await new Promise((r) => setTimeout(r, 450));
    const correct = order.every((v, i) => v === i);
    if (correct) {
      setState("ok");
    } else {
      onMistake();
      setState("err");
      setSolutionUnlocked(true);
      setShowSolution(true);
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col overflow-hidden rounded-2xl border border-border bg-[#04070F] shadow-2xl">
        <MacBar language={language} />

        <div className="space-y-2 p-4">
          {order.map((blockIdx, i) => (
            <div
              key={i}
              className="flex items-center gap-2 rounded-lg border border-white/10 bg-[#0A1020] p-2.5 font-mono text-sm text-[#E6F1FF]"
            >
              <span className="grid h-6 w-6 shrink-0 place-items-center rounded bg-sky-400/20 text-xs font-bold text-sky-300">
                {i + 1}
              </span>
              <span className="flex-1 whitespace-pre">{blocks[blockIdx]}</span>
              <button
                onClick={() => move(i, -1)}
                disabled={i === 0}
                className="rounded px-2 py-1 text-xs text-slate-400 hover:bg-white/10 disabled:opacity-30"
              >
                ↑
              </button>
              <button
                onClick={() => move(i, 1)}
                disabled={i === order.length - 1}
                className="rounded px-2 py-1 text-xs text-slate-400 hover:bg-white/10 disabled:opacity-30"
              >
                ↓
              </button>
            </div>
          ))}
        </div>

        {/* Salida */}
        <div className="border-t border-white/10 bg-black/40 px-4 py-3 font-mono text-xs">
          {state === "idle" && (
            <p className="text-slate-400">
              <span className="text-emerald-400">➜</span> Ordena las líneas y pulsa{" "}
              <span className="text-sky-300">Ejecutar</span>.
            </p>
          )}
          {state === "run" && (
            <p className="flex items-center gap-2 text-sky-300">
              <Loader2 className="h-3.5 w-3.5 animate-spin" /> Ejecutando…
            </p>
          )}
          {state === "err" && (
            <p className="flex items-center gap-2 text-red-400">
              <XCircle className="h-3.5 w-3.5" /> Error: el orden no es correcto todavía.
            </p>
          )}
          {state === "ok" && (
            <p className="flex items-center gap-2 text-emerald-400">
              <CheckCircle2 className="h-3.5 w-3.5" /> ✓ ¡Orden correcto! Bien hecho.
            </p>
          )}
        </div>

        <div className="flex items-center justify-between gap-2 border-t border-white/10 bg-[#0A1020] px-3 py-2.5">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setOrder(shuffle(blocks.map((_, i) => i)));
              setState("idle");
            }}
            className="text-slate-400 hover:bg-white/10 hover:text-white"
          >
            <RotateCcw className="mr-1.5 h-4 w-4" /> Mezclar
          </Button>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                const r = onUseFullHelp();
                if (!r.ok) return toast.error(r.reason);
                setOrder(blocks.map((_, i) => i));
                setState("ok");
                toast.success("Ayuda completa aplicada.");
              }}
              className="border-white/20 bg-transparent text-slate-200 hover:bg-white/10"
            >
              Ayuda completa
            </Button>
            {state === "ok" ? (
              <Button onClick={onSolved} className="bg-primary text-primary-foreground hover:opacity-90 glow-neon">
                Continuar <ArrowRight className="ml-1.5 h-4 w-4" />
              </Button>
            ) : (
              <Button
                onClick={verify}
                disabled={state === "run"}
                className="bg-primary text-primary-foreground hover:opacity-90 glow-neon"
              >
                {state === "run" ? (
                  <Loader2 className="mr-1.5 h-4 w-4 animate-spin" />
                ) : (
                  <Play className="mr-1.5 h-4 w-4" />
                )}
                Ejecutar
              </Button>
            )}
          </div>
        </div>
      </div>

      <SolutionPanel
        open={showSolution}
        unlocked={solutionUnlocked}
        onToggle={toggleSolution}
        solution={blocks.join("\n")}
      />
    </div>
  );
}

// Panel reutilizable "Ver solución" (sin botón de copiar al editor).
function SolutionPanel({
  open,
  unlocked,
  onToggle,
  solution,
}: {
  open: boolean;
  unlocked: boolean;
  onToggle: () => void;
  solution: string;
}) {
  return (
    <div className="rounded-2xl border border-border bg-card/70 p-4 backdrop-blur">
      <button
        onClick={onToggle}
        className="flex w-full items-center justify-between text-sm font-medium text-muted-foreground hover:text-foreground"
      >
        <span className="flex items-center gap-2">
          {open ? <EyeOff className="h-4 w-4 text-accent" /> : <Eye className="h-4 w-4 text-accent" />}
          {open
            ? "Ocultar solución"
            : unlocked
              ? "Ver solución"
              : `Ver solución (−${SOLUTION_ENERGY_COST} ⚡)`}
        </span>
        <span className="text-xs text-muted-foreground/70">{open ? "" : "Inténtalo tú primero"}</span>
      </button>
      {open && (
        <div className="mt-3 overflow-hidden rounded-lg border border-white/10 bg-[#04070F]">
          <div className="border-b border-white/10 px-3 py-1.5 text-[10px] uppercase tracking-wider text-slate-400">
            Solución de referencia
          </div>
          <pre className="overflow-x-auto p-3 font-mono text-xs leading-6 text-sky-200">
            {solution}
          </pre>
        </div>
      )}
    </div>
  );
}

// ===================== RENDERER NO-CÓDIGO =====================
function LessonRenderer({ lesson, onSolved }: { lesson: Lesson; onSolved: () => void }) {
  switch (lesson.type) {
    case "theory":
      return <TheoryView body={lesson.body} onContinue={onSolved} />;
    case "match":
      return <MatchView pairs={lesson.pairs} onSolved={onSolved} />;
    case "fill":
      return <FillView prompt={lesson.prompt} answers={lesson.answers} onSolved={onSolved} />;
    case "puzzle":
      return <PuzzleView blocks={lesson.blocks} onSolved={onSolved} />;
    case "code":
      return null;
  }
}

// -------- THEORY --------
function TheoryView({ body, onContinue }: { body: string; onContinue: () => void }) {
  return (
    <article className="rounded-2xl border border-border bg-card/70 p-6 backdrop-blur">
      <div className="space-y-3 text-sm leading-relaxed text-foreground/90">
        {body.split("\n\n").map((para, i) => {
          if (para.startsWith("- ")) {
            return (
              <ul key={i} className="ml-5 list-disc space-y-1">
                {para.split("\n").map((line, j) => (
                  <li
                    key={j}
                    dangerouslySetInnerHTML={{ __html: renderInline(line.replace(/^- /, "")) }}
                  />
                ))}
              </ul>
            );
          }
          return <p key={i} dangerouslySetInnerHTML={{ __html: renderInline(para) }} />;
        })}
      </div>
      <Button
        onClick={onContinue}
        className="mt-6 bg-primary text-primary-foreground hover:opacity-90 glow-neon"
      >
        Entendido <ArrowRight className="ml-1.5 h-4 w-4" />
      </Button>
    </article>
  );
}

function renderInline(text: string) {
  return text
    .replace(
      /`([^`]+)`/g,
      '<code class="rounded bg-secondary/60 px-1 py-0.5 font-mono text-xs text-accent">$1</code>',
    )
    .replace(/\*\*([^*]+)\*\*/g, '<strong class="text-foreground">$1</strong>');
}

// -------- MATCH --------
function MatchView({
  pairs,
  onSolved,
}: {
  pairs: { left: string; right: string }[];
  onSolved: () => void;
}) {
  const [selectedLeft, setSelectedLeft] = useState<number | null>(null);
  const [matches, setMatches] = useState<Record<number, number>>({});
  const [errors, setErrors] = useState<number>(0);
  const rightOrder = useMemo(() => shuffle(pairs.map((_, i) => i)), [pairs]);

  const allMatched = Object.keys(matches).length === pairs.length;

  const onClickRight = (rightIdx: number) => {
    if (selectedLeft === null) return;
    if (Object.values(matches).includes(rightIdx)) return;
    if (selectedLeft === rightIdx) {
      setMatches({ ...matches, [selectedLeft]: rightIdx });
      setSelectedLeft(null);
    } else {
      setErrors((e) => e + 1);
      setSelectedLeft(null);
      toast.error("No es ese par, intenta de nuevo.");
    }
  };

  return (
    <article className="rounded-2xl border border-border bg-card/70 p-6 backdrop-blur">
      <p className="mb-4 text-xs uppercase tracking-wider text-accent">Une cada par</p>
      <div className="grid grid-cols-2 gap-6">
        <div className="space-y-2">
          {pairs.map((p, i) => {
            const done = matches[i] !== undefined;
            const active = selectedLeft === i;
            return (
              <button
                key={i}
                disabled={done}
                onClick={() => setSelectedLeft(i)}
                className={`w-full rounded-lg border px-4 py-3 text-left text-sm transition ${
                  done
                    ? "border-primary/60 bg-primary/10 text-primary line-through"
                    : active
                      ? "border-accent bg-accent/15 text-accent"
                      : "border-border bg-background/40 hover:border-accent/50"
                }`}
              >
                {p.left}
              </button>
            );
          })}
        </div>
        <div className="space-y-2">
          {rightOrder.map((rightIdx) => {
            const taken = Object.values(matches).includes(rightIdx);
            return (
              <button
                key={rightIdx}
                disabled={taken}
                onClick={() => onClickRight(rightIdx)}
                className={`w-full rounded-lg border px-4 py-3 text-left text-sm transition ${
                  taken
                    ? "border-primary/60 bg-primary/10 text-primary"
                    : "border-border bg-background/40 hover:border-accent/50"
                }`}
              >
                {pairs[rightIdx].right}
              </button>
            );
          })}
        </div>
      </div>
      <div className="mt-5 flex items-center justify-between">
        <p className="text-xs text-muted-foreground">
          {Object.keys(matches).length}/{pairs.length} pares · {errors} errores
        </p>
        <Button
          disabled={!allMatched}
          onClick={onSolved}
          className="bg-primary text-primary-foreground hover:opacity-90 glow-neon"
        >
          <CheckCircle2 className="mr-1.5 h-4 w-4" /> Completar
        </Button>
      </div>
    </article>
  );
}

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// -------- FILL --------
function FillView({
  prompt,
  answers,
  onSolved,
}: {
  prompt: string;
  answers: string[];
  onSolved: () => void;
}) {
  const [value, setValue] = useState("");
  const [status, setStatus] = useState<"idle" | "ok" | "err">("idle");

  const submit = () => {
    const ok = answers.some((a) => a.toLowerCase().trim() === value.toLowerCase().trim());
    setStatus(ok ? "ok" : "err");
    if (ok) setTimeout(onSolved, 600);
  };

  const parts = prompt.split("___");
  return (
    <article className="rounded-2xl border border-border bg-card/70 p-6 backdrop-blur">
      <p className="mb-4 text-xs uppercase tracking-wider text-accent">Completa la palabra</p>
      <pre className="whitespace-pre-wrap rounded-lg border border-white/10 bg-[#04070F] p-4 font-mono text-sm text-[#E6F1FF]">
        {parts[0]}
        <input
          autoFocus
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && submit()}
          className="mx-1 inline-block w-32 rounded border-b-2 border-sky-400 bg-transparent px-1 text-sky-300 outline-none focus:border-sky-300"
          placeholder="___"
        />
        {parts[1]}
      </pre>
      <div className="mt-4 flex items-center justify-between">
        {status === "err" && (
          <span className="text-xs text-destructive">No es esa palabra, intenta otra.</span>
        )}
        {status === "ok" && <span className="text-xs text-primary">¡Correcto!</span>}
        {status === "idle" && <span />}
        <Button onClick={submit} className="bg-primary text-primary-foreground hover:opacity-90">
          Verificar
        </Button>
      </div>
    </article>
  );
}

// -------- PUZZLE --------
function PuzzleView({ blocks, onSolved }: { blocks: string[]; onSolved: () => void }) {
  const [order, setOrder] = useState<number[]>(() => shuffle(blocks.map((_, i) => i)));
  const [status, setStatus] = useState<"idle" | "ok" | "err">("idle");

  const move = (i: number, dir: -1 | 1) => {
    const j = i + dir;
    if (j < 0 || j >= order.length) return;
    const next = [...order];
    [next[i], next[j]] = [next[j], next[i]];
    setOrder(next);
    setStatus("idle");
  };

  const verify = () => {
    const correct = order.every((v, i) => v === i);
    setStatus(correct ? "ok" : "err");
    if (correct) setTimeout(onSolved, 600);
  };

  return (
    <article className="rounded-2xl border border-border bg-card/70 p-6 backdrop-blur">
      <p className="mb-4 text-xs uppercase tracking-wider text-accent">Ordena los bloques</p>
      <ol className="space-y-2">
        {order.map((blockIdx, i) => (
          <li
            key={i}
            className="flex items-center gap-2 rounded-lg border border-white/10 bg-[#04070F] p-3 font-mono text-sm text-[#E6F1FF]"
          >
            <span className="grid h-6 w-6 shrink-0 place-items-center rounded bg-sky-400/20 text-xs font-bold text-sky-300">
              {i + 1}
            </span>
            <span className="flex-1 whitespace-pre">{blocks[blockIdx]}</span>
            <button
              onClick={() => move(i, -1)}
              disabled={i === 0}
              className="rounded px-2 py-1 text-xs text-slate-400 hover:bg-white/10 disabled:opacity-30"
            >
              ↑
            </button>
            <button
              onClick={() => move(i, 1)}
              disabled={i === order.length - 1}
              className="rounded px-2 py-1 text-xs text-slate-400 hover:bg-white/10 disabled:opacity-30"
            >
              ↓
            </button>
          </li>
        ))}
      </ol>
      <div className="mt-4 flex items-center justify-between">
        {status === "err" && <span className="text-xs text-destructive">Orden incorrecto.</span>}
        {status === "ok" && <span className="text-xs text-primary">¡Perfecto!</span>}
        {status === "idle" && <span />}
        <Button onClick={verify} className="bg-primary text-primary-foreground hover:opacity-90">
          Verificar orden
        </Button>
      </div>
    </article>
  );
}

async function rewardUser(userId: string, xp: number) {
  try {
    const { data } = await supabase
      .from("profiles")
      .select("xp, streak_days, last_active_date")
      .eq("id", userId)
      .maybeSingle();
    if (!data) return;
    const today = new Date().toISOString().slice(0, 10);
    let streak = data.streak_days ?? 0;
    if (data.last_active_date !== today) {
      const yesterday = new Date(Date.now() - 86_400_000).toISOString().slice(0, 10);
      streak = data.last_active_date === yesterday ? streak + 1 : 1;
    }
    await supabase
      .from("profiles")
      .update({
        xp: (data.xp ?? 0) + xp,
        streak_days: streak,
        last_active_date: today,
      })
      .eq("id", userId);
  } catch {
    // sin DB: el progreso se guarda en localStorage
  }
}