"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Activity,
  BatteryCharging,
  BookOpen,
  GraduationCap,
  Heart,
  Home,
  LayoutDashboard,
  LogOut,
  Menu,
  ShoppingBag,
  Sparkles,
  Terminal,
  Trophy,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/lib/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { useProgress } from "@/lib/progress";
import { useGame } from "@/lib/game";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/theme-toggle";
import { SessionTracker } from "@/components/session-tracker";
import { endUserSession, trackAuthEvent } from "@/lib/supabase/tracking";

export type NavKey =
  | "inicio"
  | "progreso"
  | "leaderboard"
  | "rutas"
  | "cursos"
  | "practica"
  | "tienda";

const MAIN_NAV: { key: NavKey; label: string; icon: typeof Home; href: string; badge?: string }[] = [
  { key: "inicio", label: "Inicio", icon: LayoutDashboard, href: "/inicio" },
  { key: "progreso", label: "Mi progreso", icon: Activity, href: "/progreso" },
  { key: "leaderboard", label: "Leaderboard", icon: Trophy, href: "/leaderboard", badge: "NEW" },
];

const LEARN_NAV: { key: NavKey; label: string; icon: typeof Home; href: string }[] = [
  { key: "rutas", label: "Rutas", icon: GraduationCap, href: "/rutas" },
  { key: "cursos", label: "Cursos", icon: BookOpen, href: "/dashboard" },
  { key: "practica", label: "Práctica", icon: Terminal, href: "/practica" },
  { key: "tienda", label: "Tienda", icon: ShoppingBag, href: "/tienda" },
];

export function AppShell({
  active,
  children,
}: {
  active: NavKey;
  children: React.ReactNode;
}) {
  const router = useRouter();
  const { user } = useAuth();
  const { xp, completedCount } = useProgress();
  const { state: game } = useGame();
  const [menuOpen, setMenuOpen] = useState(false);

  // Cierra el menú con Escape y bloquea el scroll del fondo mientras está abierto
  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMenuOpen(false);
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  const onLogout = async () => {
    await endUserSession(window.location.pathname);
    await trackAuthEvent("logout");
    await supabase.auth.signOut();
    toast.success("Sesión cerrada.");
    router.push("/");
  };

  const initials = (user?.email?.split("@")[0] ?? "AL").slice(0, 2).toUpperCase();

  const sidebar = (
    <SidebarContent
      active={active}
      xp={xp}
      completedCount={completedCount}
      hearts={game.hearts}
      energy={game.energy}
      onNavigate={() => setMenuOpen(false)}
    />
  );

  return (
    <div className="relative min-h-screen bg-background">
      <SessionTracker userId={user?.id ?? null} />
      {/* Sidebar fija en escritorio */}
      <aside className="fixed inset-y-0 left-0 z-20 hidden w-64 flex-col bg-[#081A33] dark:border-r dark:border-white/10 lg:flex">
        {sidebar}
      </aside>

      {/* Cajón lateral móvil (hamburguesa) */}
      <div
        className={`fixed inset-0 z-50 lg:hidden ${menuOpen ? "" : "pointer-events-none"}`}
        aria-hidden={!menuOpen}
      >
        <div
          onClick={() => setMenuOpen(false)}
          className={`absolute inset-0 bg-black/50 backdrop-blur-sm transition-opacity duration-300 ${
            menuOpen ? "opacity-100" : "opacity-0"
          }`}
        />
        <aside
          className={`absolute left-0 top-0 flex h-full w-72 max-w-[85vw] flex-col bg-[#081A33] shadow-2xl transition-transform duration-300 ${
            menuOpen ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          <button
            onClick={() => setMenuOpen(false)}
            aria-label="Cerrar menú"
            className="absolute right-3 top-4 grid h-8 w-8 place-items-center rounded-lg text-slate-400 transition hover:bg-white/10 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
          {sidebar}
        </aside>
      </div>

      <div className="relative z-10 flex min-h-screen flex-col lg:pl-64">
        {/* Header superior */}
        <header className="flex h-16 items-center justify-between gap-3 border-b border-border bg-card px-4 sm:px-6">
          <div className="flex items-center gap-2 lg:hidden">
            <button
              onClick={() => setMenuOpen(true)}
              aria-label="Abrir menú"
              className="grid h-9 w-9 place-items-center rounded-lg border border-border text-muted-foreground transition hover:bg-secondary hover:text-foreground"
            >
              <Menu className="h-5 w-5" />
            </button>
            <Link href="/" className="flex items-center">
              <span className="font-logo text-sm text-foreground">ALINE</span>
            </Link>
          </div>
          <nav className="hidden items-center gap-1 text-sm font-medium lg:flex">
            {MAIN_NAV.concat(LEARN_NAV.filter((n) => n.key !== "cursos")).map((it) => (
              <Link
                key={it.key + it.href}
                href={it.href}
                className={`rounded-full px-3.5 py-1.5 transition ${
                  active === it.key
                    ? "bg-foreground text-background"
                    : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                }`}
              >
                {it.label}
              </Link>
            ))}
          </nav>
          <div className="flex items-center gap-2 sm:gap-3">
            <div className="hidden items-center gap-1.5 rounded-full border border-border bg-secondary/60 px-2.5 py-1 text-xs font-medium text-foreground md:flex">
              <Heart className="h-3.5 w-3.5 text-rose-500" /> {game.hearts}
            </div>
            <div className="hidden items-center gap-1.5 rounded-full border border-border bg-secondary/60 px-2.5 py-1 text-xs font-medium text-foreground md:flex">
              <BatteryCharging className="h-3.5 w-3.5 text-amber-500" /> {game.energy}
            </div>
            <div className="hidden items-center gap-2 rounded-full border border-border bg-secondary/60 px-3 py-1.5 text-xs font-medium text-foreground md:flex">
              <Sparkles className="h-3.5 w-3.5 text-primary" /> {xp} XP
            </div>
            <ThemeToggle />
            <div className="grid h-9 w-9 place-items-center rounded-full bg-[#2E5FA9] text-xs font-bold text-white">
              {initials}
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={onLogout}
              className="text-muted-foreground hover:text-destructive"
            >
              <LogOut className="h-4 w-4 sm:mr-1.5" />
              <span className="hidden sm:inline">Salir</span>
            </Button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}

function SidebarContent({
  active,
  xp,
  completedCount,
  hearts,
  energy,
  onNavigate,
}: {
  active: NavKey;
  xp: number;
  completedCount: number;
  hearts: number;
  energy: number;
  onNavigate: () => void;
}) {
  return (
    <>
      <div className="flex h-16 shrink-0 items-center px-5">
        <Link href="/" onClick={onNavigate} className="flex items-center">
          <span className="font-logo text-base text-white">ALINE</span>
        </Link>
      </div>
      <nav className="flex flex-1 flex-col gap-0.5 overflow-y-auto px-3 pb-6 pt-2">
        <Link
          href="/"
          onClick={onNavigate}
          className="group flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-slate-400 transition hover:bg-white/5 hover:text-white"
        >
          <Home className="h-4 w-4" />
          <span className="flex-1">Home</span>
        </Link>
        {MAIN_NAV.map((it) => (
          <NavItem
            key={it.key}
            label={it.label}
            icon={it.icon}
            href={it.href}
            badge={it.badge}
            active={active === it.key}
            onNavigate={onNavigate}
          />
        ))}

        <p className="mt-6 px-3 text-[10px] font-semibold uppercase tracking-[0.25em] text-slate-500">
          Aprende
        </p>
        {LEARN_NAV.map((it) => (
          <NavItem
            key={it.key}
            label={it.label}
            icon={it.icon}
            href={it.href}
            active={active === it.key}
            onNavigate={onNavigate}
          />
        ))}

        <div className="mt-auto rounded-xl border border-white/10 bg-white/5 p-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-sky-300">
            Estado jugador
          </p>
          <div className="mt-2 flex items-center gap-2 text-xs text-slate-300">
            <Heart className="h-3.5 w-3.5 text-rose-400" /> {hearts}/10 corazones
          </div>
          <div className="mt-1 flex items-center gap-2 text-xs text-slate-300">
            <BatteryCharging className="h-3.5 w-3.5 text-amber-400" /> {energy} energía
          </div>
          <p className="mt-2 font-display text-2xl font-bold text-white">
            {xp}
            <span className="ml-1 text-sm font-normal text-slate-400">XP</span>
          </p>
          <div className="mt-2 flex items-center gap-2 text-xs text-slate-400">
            <Sparkles className="h-3.5 w-3.5 text-sky-300" /> {completedCount} lecciones
            completadas
          </div>
        </div>
      </nav>
    </>
  );
}

function NavItem({
  label,
  icon: Icon,
  href,
  active,
  badge,
  onNavigate,
}: {
  label: string;
  icon: typeof Home;
  href: string;
  active?: boolean;
  badge?: string;
  onNavigate?: () => void;
}) {
  return (
    <Link
      href={href}
      onClick={onNavigate}
      className={`group flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition ${
        active
          ? "bg-white/10 font-medium text-white"
          : "text-slate-400 hover:bg-white/5 hover:text-white"
      }`}
    >
      <Icon className={`h-4 w-4 ${active ? "text-sky-300" : ""}`} />
      <span className="flex-1">{label}</span>
      {badge && (
        <span className="rounded-full bg-emerald-400/20 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-emerald-300">
          {badge}
        </span>
      )}
    </Link>
  );
}
