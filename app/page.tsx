"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  Dna,
  FlaskConical,
  Microscope,
  Terminal,
  Code2,
  Database,
  Brain,
  Activity,
  Sparkles,
  ArrowRight,
  BookOpen,
  Languages,
  Lock,
} from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { COURSES } from "@/data/courses";
import { AuthModal } from "@/components/auth-modal";
import { ThemeToggle } from "@/components/theme-toggle";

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

export default function Landing() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [authOpen, setAuthOpen] = useState(false);
  const [authTab, setAuthTab] = useState<"login" | "signup">("login");

  const openAuth = (tab: "login" | "signup" = "login") => {
    setAuthTab(tab);
    setAuthOpen(true);
  };

  return (
    <main className="relative min-h-screen overflow-hidden">
      <div className="absolute inset-0 bg-grid opacity-25" aria-hidden />
      <div
        className="pointer-events-none absolute inset-0"
        aria-hidden
        style={{
          background:
            "radial-gradient(1200px 600px at 80% 20%, rgba(94,135,199,0.14), transparent 60%), radial-gradient(800px 500px at 10% 90%, rgba(46,95,169,0.10), transparent 60%)",
        }}
      />

      <Nav onLogin={() => openAuth("login")} />
      <Hero onStart={() => openAuth("signup")} />
      <Cursos onStart={() => openAuth("signup")} />
      <Conectado />
      <Mentor onStart={() => openAuth("signup")} />
      <Footer />

      <AuthModal open={authOpen} onOpenChange={setAuthOpen} defaultTab={authTab} />
    </main>
  );
}

function Nav({ onLogin }: { onLogin: () => void }) {
  return (
    <header className="relative mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
      <Link href="/" className="flex items-center" aria-label="Aline">
        <span className="font-logo text-xl text-primary">ALINE</span>
      </Link>
      <nav className="hidden items-center gap-8 text-sm text-muted-foreground md:flex">
        <a href="#cursos" className="hover:text-foreground">
          Cursos
        </a>
        <a href="#conectado" className="hover:text-foreground">
          Cómo funciona
        </a>
        <a href="#mentor" className="hover:text-foreground">
          AI-Mentor
        </a>
      </nav>
      <div className="flex items-center gap-3">
        <ThemeToggle />
        <Button onClick={onLogin} className="bg-primary text-primary-foreground hover:opacity-90 glow-neon">
          Iniciar sesión
        </Button>
      </div>
    </header>
  );
}

function Hero({ onStart }: { onStart: () => void }) {
  return (
    <section className="relative mx-auto max-w-5xl px-6 py-16 text-center lg:py-24">
      <span className="mx-auto mb-6 inline-flex w-fit items-center gap-2 rounded-full border border-accent/30 bg-accent/5 px-3 py-1 text-xs uppercase tracking-[0.25em] text-accent">
        <Microscope className="h-3 w-3" /> Aline · Biología computacional
      </span>
      <h1 className="font-display text-4xl font-bold leading-[1.05] sm:text-5xl lg:text-6xl">
        <span className="text-primary text-glow-neon">Aline</span>: ciencia de datos
        <br className="hidden sm:block" /> genómicos gamificada
      </h1>
      <p className="mx-auto mt-6 max-w-2xl text-base text-muted-foreground sm:text-lg">
        Cada curso empieza desde <span className="text-accent">Nivel 0</span> con ejercicios de unir,
        completar, rompecabezas y código en consola tipo Mac. Todo está conectado: aplicamos
        programación, datos e inglés a la biología.
      </p>

      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <Button
          size="lg"
          onClick={onStart}
          className="bg-primary text-primary-foreground hover:opacity-90 glow-neon"
        >
          Empezar gratis <ArrowRight className="ml-1 h-4 w-4" />
        </Button>
        <a href="#cursos">
          <Button size="lg" variant="outline" className="border-accent/40 text-accent hover:bg-accent/10">
            Ver cursos
          </Button>
        </a>
      </div>

      <div className="mt-12 flex flex-wrap items-center justify-center gap-x-8 gap-y-3 text-muted-foreground">
        <TechItem icon={<Code2 className="h-4 w-4" />} label="Python" />
        <TechItem icon={<Database className="h-4 w-4" />} label="SQL" />
        <TechItem icon={<Terminal className="h-4 w-4" />} label="Shell" />
        <TechItem icon={<Languages className="h-4 w-4" />} label="Inglés" />
        <TechItem icon={<Dna className="h-4 w-4" />} label="Genómica" />
        <TechItem icon={<Activity className="h-4 w-4" />} label="Transcriptómica" />
        <TechItem icon={<FlaskConical className="h-4 w-4" />} label="Proteómica" />
        <TechItem icon={<Microscope className="h-4 w-4" />} label="Metabolómica" />
        <TechItem icon={<Brain className="h-4 w-4" />} label="AI-Mentor" />
      </div>
    </section>
  );
}

function TechItem({ icon, label }: { icon: React.ReactNode; label: string }) {
  return (
    <span className="inline-flex items-center gap-2 text-sm">
      <span className="text-accent">{icon}</span>
      {label}
    </span>
  );
}

function Cursos({ onStart }: { onStart: () => void }) {
  return (
    <section id="cursos" className="relative mx-auto max-w-7xl px-6 py-16">
      <div className="mb-10 flex flex-col items-center text-center">
        <span className="mb-3 text-xs uppercase tracking-[0.25em] text-accent">Catálogo</span>
        <h2 className="font-display text-3xl font-bold sm:text-4xl">8 cursos, todos conectados</h2>
        <p className="mt-3 max-w-2xl text-muted-foreground">
          Python, datos e inglés son la base. Las ómicas (genómica, transcriptómica,
          proteómica, metabolómica) las aplican.
        </p>
      </div>

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {COURSES.map((c) => {
          const Icon = ICONS[c.icon];
          const hasPre = c.prerequisites.length > 0;
          return (
            <article
              key={c.id}
              className="group flex flex-col rounded-2xl border border-border bg-card/70 p-5 backdrop-blur transition hover:border-accent/40 hover:bg-card"
            >
              <span className="grid h-11 w-11 place-items-center rounded-xl bg-accent/10 text-accent">
                <Icon className="h-5 w-5" />
              </span>
              <h3 className="mt-4 font-display text-base font-semibold leading-snug">{c.name}</h3>
              <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">{c.tagline}</p>
              {hasPre && (
                <p className="mt-3 inline-flex items-center gap-1 text-[10px] text-amber-600 dark:text-amber-400">
                  <Lock className="h-3 w-3" /> Necesita:{" "}
                  {c.prerequisites
                    .map((id) => COURSES.find((x) => x.id === id)?.short ?? id)
                    .join(" · ")}
                </p>
              )}
              <div className="mt-auto pt-4 text-[11px] text-muted-foreground">
                {c.lessons.length} lecciones · desde Nivel 0
              </div>
              <Button
                variant="outline"
                onClick={onStart}
                className="mt-3 w-full border-accent/40 text-accent hover:bg-accent/10"
              >
                <BookOpen className="mr-2 h-4 w-4" /> Entrar
              </Button>
            </article>
          );
        })}
      </div>
    </section>
  );
}

function Conectado() {
  return (
    <section id="conectado" className="relative mx-auto max-w-5xl px-6 py-16 text-center">
      <span className="mb-3 inline-block text-xs uppercase tracking-[0.25em] text-accent">
        Cómo funciona
      </span>
      <h2 className="font-display text-3xl font-bold sm:text-4xl">
        ¿No sabes programar? Empieza por <span className="text-primary text-glow-neon">Python</span>
      </h2>
      <p className="mx-auto mt-4 max-w-2xl text-muted-foreground">
        Si entras a un curso de Genómica o Transcriptómica sin saber programación, te avisamos:
        primero el camino de Python y Shell. SQL te abre las bases de datos biológicas, Inglés te
        deja leer papers. Todo se conecta para interpretar datos ómicos reales.
      </p>
      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        <Step n="1" title="Fundamentos" text="Python · Shell · SQL · Inglés científico" />
        <Step n="2" title="Práctica" text="Unir, completar, rompecabezas y código en consola Mac" />
        <Step n="3" title="Aplicación" text="Genómica · Transcriptómica · Proteómica · Metabolómica" />
      </div>
    </section>
  );
}

function Step({ n, title, text }: { n: string; title: string; text: string }) {
  return (
    <div className="rounded-2xl border border-border bg-card/70 p-5 text-left backdrop-blur">
      <span className="font-display text-3xl font-bold text-primary text-glow-neon">{n}</span>
      <h3 className="mt-2 font-display text-lg font-semibold">{title}</h3>
      <p className="mt-1 text-sm text-muted-foreground">{text}</p>
    </div>
  );
}

function Mentor({ onStart }: { onStart: () => void }) {
  return (
    <section id="mentor" className="relative mx-auto max-w-5xl px-6 py-16 text-center">
      <span className="mb-3 inline-block text-xs uppercase tracking-[0.25em] text-accent">
        AI-Mentor
      </span>
      <h2 className="font-display text-3xl font-bold sm:text-4xl">
        Un tutor que{" "}
        <span className="text-primary text-glow-neon">no te da la respuesta</span>
      </h2>
      <p className="mx-auto mt-4 max-w-2xl text-muted-foreground">
        Método socrático: te hace preguntas, te muestra pistas y revisa tu código en la consola
        integrada para que aprendas haciendo.
      </p>
      <Button
        size="lg"
        onClick={onStart}
        className="mt-8 bg-primary text-primary-foreground hover:opacity-90 glow-neon"
      >
        Entrar al laboratorio
      </Button>
    </section>
  );
}

function Footer() {
  return (
    <footer className="relative mx-auto max-w-7xl px-6 py-10 text-center text-xs text-muted-foreground">
      © {new Date().getFullYear()} Aline · Biología computacional para la próxima generación.
    </footer>
  );
}
