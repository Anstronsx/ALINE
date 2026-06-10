"use client";

import Link from "next/link";
import { useMemo } from "react";
import {
  ArrowRight,
  Atom,
  BrainCircuit,
  Compass,
  Dna,
  GraduationCap,
  Heart,
  Layers,
  Microscope,
  Quote,
  Rocket,
  Sparkles,
  Star,
  Target,
  Terminal,
  Trophy,
} from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { Button } from "@/components/ui/button";
import { useProgress } from "@/lib/progress";
import { useGame } from "@/lib/game";
import { COURSES } from "@/data/courses";
import {
  PYTHON_MASTER_LEVELS,
  PYTHON_MASTER_OBJECTIVES,
  PYTHON_MASTER_TOTAL_COURSES,
  PYTHON_MASTER_TOTAL_HOURS,
  PYTHON_MASTER_TOTAL_PROJECTS,
} from "@/data/python-master-plan";

const PILLARS = [
  {
    icon: Terminal,
    title: "Aprende haciendo",
    text: "Cada lección se resuelve en una consola estilo Mac: compilas, fallas, ves la respuesta y avanzas.",
  },
  {
    icon: BrainCircuit,
    title: "Mentor con IA",
    text: "Un tutor socrático te acompaña, te da pistas y revisa tu razonamiento sin darte la solución directa.",
  },
  {
    icon: Dna,
    title: "Ciencia aplicada",
    text: "Conectamos programación, datos e inglés con genómica, transcriptómica, proteómica y metabolómica.",
  },
  {
    icon: Trophy,
    title: "Progreso gamificado",
    text: "Corazones, energía, cartas de atributos y XP convierten tu aprendizaje en una aventura.",
  },
];

export default function InicioPage() {
  const { xp, completedCount } = useProgress();
  const { state: game } = useGame();

  const featured = useMemo(() => COURSES.slice(0, 4), []);
  const totalLessons = useMemo(
    () => COURSES.reduce((acc, c) => acc + c.lessons.length, 0),
    [],
  );
  const level = Math.floor(xp / 200) + 1;

  return (
    <AppShell active="inicio">
      {/* HERO de presentación */}
      <section className="relative overflow-hidden rounded-3xl border border-white/10 bg-[#050d1a] p-8 text-white sm:p-12">
        <div
          className="pointer-events-none absolute inset-0"
          aria-hidden
          style={{
            background:
              "radial-gradient(900px 480px at 82% 8%, rgba(94,135,199,0.42), transparent 60%), radial-gradient(620px 420px at 6% 110%, rgba(46,95,169,0.40), transparent 60%)",
          }}
        />
        <div className="pointer-events-none absolute inset-0 bg-grid opacity-[0.15]" aria-hidden />

        {/* Órbitas decorativas */}
        <div
          className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full border border-white/10"
          aria-hidden
        />
        <div
          className="pointer-events-none absolute -right-10 top-10 h-56 w-56 rounded-full border border-sky-400/20"
          aria-hidden
        />

        <div className="relative">
          <span className="inline-flex items-center gap-2 rounded-full border border-sky-400/30 bg-sky-400/10 px-3 py-1 text-xs font-medium tracking-wide text-sky-200">
            <Sparkles className="h-3.5 w-3.5" /> Bienvenida a Aline
          </span>

          <h1 className="mt-6 max-w-3xl font-display text-4xl font-bold leading-[1.05] sm:text-5xl lg:text-6xl">
            Donde la{" "}
            <span className="bg-gradient-to-r from-sky-300 via-sky-200 to-indigo-200 bg-clip-text text-transparent">
              biología computacional
            </span>{" "}
            se vuelve una aventura.
          </h1>

          <p className="mt-5 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
            Una plataforma para formarte de cero a profesional en Python, datos y ómicas. Aprende
            jugando: niveles, corazones, energía, mentor con IA y proyectos reales en cada paso.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Button
              asChild
              size="lg"
              className="bg-sky-500 text-white hover:bg-sky-400"
            >
              <Link href="/dashboard">
                Explorar cursos <ArrowRight className="ml-1.5 h-4 w-4" />
              </Link>
            </Button>
            <Button
              asChild
              size="lg"
              variant="outline"
              className="border-white/20 bg-white/5 text-white hover:bg-white/10"
            >
              <Link href="/rutas">
                <Compass className="mr-1.5 h-4 w-4" /> Ver rutas de aprendizaje
              </Link>
            </Button>
          </div>

          {/* Métricas del catálogo */}
          <div className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-4">
            <HeroStat icon={<Layers className="h-4 w-4" />} value="13" label="Niveles" />
            <HeroStat
              icon={<GraduationCap className="h-4 w-4" />}
              value={`${PYTHON_MASTER_TOTAL_COURSES}+`}
              label="Cursos Python"
            />
            <HeroStat
              icon={<Target className="h-4 w-4" />}
              value={`${PYTHON_MASTER_TOTAL_HOURS}`}
              label="Horas de ruta"
            />
            <HeroStat
              icon={<Rocket className="h-4 w-4" />}
              value={`${PYTHON_MASTER_TOTAL_PROJECTS}+`}
              label="Proyectos"
            />
          </div>
        </div>
      </section>

      {/* Tarjeta de bienvenida del jugador */}
      <section className="mt-6 grid gap-4 lg:grid-cols-3">
        <div className="rounded-2xl border border-border bg-gradient-to-br from-card via-card to-secondary/30 p-6 lg:col-span-2">
          <p className="text-xs uppercase tracking-[0.25em] text-accent">Tu viaje</p>
          <h2 className="mt-1 font-display text-2xl font-bold">
            Nivel {level} · Científico en formación
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Llevas {completedCount} lecciones completadas y {xp} XP. Sigue avanzando para desbloquear
            cartas, retos y rangos superiores.
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <MiniBadge icon={<Heart className="h-4 w-4 text-rose-500" />} label={`${game.hearts}/10 vidas`} />
            <MiniBadge icon={<Sparkles className="h-4 w-4 text-primary" />} label={`${xp} XP`} />
            <MiniBadge icon={<Star className="h-4 w-4 text-amber-500" />} label={`${game.energy} energía`} />
          </div>
        </div>

        <div className="flex flex-col justify-between rounded-2xl border border-border bg-card p-6">
          <div>
            <p className="text-xs uppercase tracking-[0.25em] text-accent">Catálogo vivo</p>
            <p className="mt-2 font-display text-4xl font-bold">{COURSES.length}</p>
            <p className="text-sm text-muted-foreground">cursos disponibles · {totalLessons} lecciones</p>
          </div>
          <Button asChild variant="outline" className="mt-4 w-full">
            <Link href="/progreso">
              Ver mi progreso <ArrowRight className="ml-1.5 h-4 w-4" />
            </Link>
          </Button>
        </div>
      </section>

      {/* Pilares de la plataforma */}
      <section className="mt-10">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.25em] text-accent">Por qué Aline</p>
            <h2 className="mt-1 font-display text-2xl font-bold sm:text-3xl">
              Una forma distinta de aprender a programar
            </h2>
          </div>
        </div>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {PILLARS.map((p) => (
            <article
              key={p.title}
              className="group rounded-2xl border border-border bg-card p-6 transition hover:-translate-y-1 hover:border-primary/40 hover:shadow-lg"
            >
              <span className="grid h-11 w-11 place-items-center rounded-xl bg-primary/10 text-primary transition group-hover:bg-primary group-hover:text-primary-foreground">
                <p.icon className="h-5 w-5" />
              </span>
              <h3 className="mt-4 font-display text-lg font-semibold">{p.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{p.text}</p>
            </article>
          ))}
        </div>
      </section>

      {/* Objetivos del Plan Maestro */}
      <section className="mt-10 overflow-hidden rounded-3xl border border-border bg-[#081A33] p-8 text-white">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-xl">
            <p className="text-xs uppercase tracking-[0.25em] text-sky-300">Plan Maestro Python 2026</p>
            <h2 className="mt-2 font-display text-2xl font-bold sm:text-3xl">
              De principiante a desarrollador senior
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-300">
              Una progresión pedagógica completa que cubre desde los fundamentos hasta arquitectura
              de software, IA y DevOps.
            </p>
            <Button asChild className="mt-5 bg-sky-500 text-white hover:bg-sky-400">
              <Link href="/rutas">
                Ver el plan completo <ArrowRight className="ml-1.5 h-4 w-4" />
              </Link>
            </Button>
          </div>
          <div className="flex flex-wrap gap-2 lg:max-w-md lg:justify-end">
            {PYTHON_MASTER_OBJECTIVES.map((obj) => (
              <span
                key={obj}
                className="rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs text-slate-200"
              >
                {obj}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* Cursos destacados */}
      <section className="mt-10">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.25em] text-accent">Empieza hoy</p>
            <h2 className="mt-1 font-display text-2xl font-bold sm:text-3xl">Cursos destacados</h2>
          </div>
          <Button asChild variant="ghost" className="text-primary hover:bg-secondary">
            <Link href="/dashboard">
              Ver todos <ArrowRight className="ml-1.5 h-4 w-4" />
            </Link>
          </Button>
        </div>
        <div className="mt-6 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {featured.map((c) => (
            <Link
              key={c.id}
              href={`/course/${c.id}`}
              className="group flex flex-col rounded-2xl border border-border bg-card p-5 transition hover:-translate-y-1 hover:border-primary/40 hover:shadow-lg"
            >
              <span className="grid h-11 w-11 place-items-center rounded-xl bg-secondary text-primary">
                <Microscope className="h-5 w-5" />
              </span>
              <h3 className="mt-4 font-display text-base font-semibold leading-snug">{c.name}</h3>
              <p className="mt-2 line-clamp-2 flex-1 text-sm text-muted-foreground">{c.tagline}</p>
              <span className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-primary">
                Entrar <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Cita / cierre elegante */}
      <section className="mt-10 mb-2 rounded-3xl border border-border bg-gradient-to-br from-secondary/40 via-card to-card p-8 text-center sm:p-12">
        <Quote className="mx-auto h-8 w-8 text-primary" />
        <p className="mx-auto mt-4 max-w-2xl font-display text-xl font-semibold leading-relaxed sm:text-2xl">
          “La mejor forma de aprender ciencia de datos es resolviéndola, un reto a la vez.”
        </p>
        <p className="mt-3 inline-flex items-center gap-2 text-sm text-muted-foreground">
          <Atom className="h-4 w-4 text-accent" /> Aline
        </p>
        <Button asChild size="lg" className="mt-6 bg-primary text-primary-foreground hover:opacity-90 glow-neon">
          <Link href="/dashboard">
            Comenzar mi formación <ArrowRight className="ml-1.5 h-4 w-4" />
          </Link>
        </Button>
      </section>
    </AppShell>
  );
}

function HeroStat({
  icon,
  value,
  label,
}: {
  icon: React.ReactNode;
  value: string;
  label: string;
}) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur">
      <div className="flex items-center gap-2 text-xs uppercase tracking-wider text-sky-200">
        {icon} {label}
      </div>
      <p className="mt-2 font-display text-3xl font-bold text-white">{value}</p>
    </div>
  );
}

function MiniBadge({ icon, label }: { icon: React.ReactNode; label: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-background/60 px-3 py-1.5 text-xs font-medium text-foreground">
      {icon} {label}
    </span>
  );
}
