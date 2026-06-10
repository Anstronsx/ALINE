import { supabase } from "@/lib/supabase/client";
import type { Json } from "@/lib/supabase/types";

function deviceType(): "mobile" | "tablet" | "desktop" | "unknown" {
  if (typeof window === "undefined") return "unknown";
  const w = window.innerWidth;
  if (w < 768) return "mobile";
  if (w < 1024) return "tablet";
  return "desktop";
}

/** Inicia sesión de navegación al entrar a la app (después de login). */
export async function startUserSession(entryPath: string) {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data, error } = await supabase
    .from("user_sessions")
    .insert({
      user_id: user.id,
      entry_path: entryPath,
      referrer: typeof document !== "undefined" ? document.referrer || null : null,
      device_type: deviceType(),
      user_agent: typeof navigator !== "undefined" ? navigator.userAgent : null,
    })
    .select("id")
    .single();

  if (error || !data) return null;

  if (typeof window !== "undefined") {
    sessionStorage.setItem("aline:session_id", data.id);
  }
  return data.id as string;
}

/** Cierra la sesión activa y registra tiempo total. */
export async function endUserSession(exitPath?: string) {
  const sessionId =
    typeof window !== "undefined" ? sessionStorage.getItem("aline:session_id") : null;
  if (!sessionId) return;

  await supabase.rpc("end_user_session", {
    p_session_id: sessionId,
    p_exit_path: exitPath ?? undefined,
  });

  sessionStorage.removeItem("aline:session_id");
}

/** Registra visita a una página dentro de la sesión. */
export async function trackPageView(path: string, pageTitle?: string) {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return;

  const sessionId =
    typeof window !== "undefined" ? sessionStorage.getItem("aline:session_id") : null;

  await supabase.from("page_views").insert({
    user_id: user.id,
    session_id: sessionId,
    path,
    page_title: pageTitle ?? null,
  });
}

/** Eventos de producto: tienda, AI mentor, solución, etc. */
export async function trackProductEvent(
  eventName: string,
  properties: Record<string, Json> = {},
  path?: string,
) {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return;

  const sessionId =
    typeof window !== "undefined" ? sessionStorage.getItem("aline:session_id") : null;

  await supabase.from("product_events").insert({
    user_id: user.id,
    session_id: sessionId,
    event_name: eventName,
    path: path ?? (typeof window !== "undefined" ? window.location.pathname : null),
    properties,
  });
}

/** Registra login/logout desde la app. */
export async function trackAuthEvent(
  eventType: "login" | "logout" | "oauth_callback",
  provider?: string,
) {
  const {
    data: { user },
  } = await supabase.auth.getUser();

  await supabase.from("auth_events").insert({
    user_id: user?.id ?? null,
    event_type: eventType,
    provider: provider ?? null,
    path: typeof window !== "undefined" ? window.location.pathname : null,
    user_agent: typeof navigator !== "undefined" ? navigator.userAgent : null,
  });
}

/** Guarda o actualiza progreso de lección en Supabase. */
export async function upsertLessonProgress(input: {
  courseId: string;
  lessonId: string;
  lessonType: string;
  status: "started" | "completed" | "abandoned";
  xpEarned?: number;
  mistakes?: number;
  timeSpentSeconds?: number;
}) {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return;

  const row = {
    user_id: user.id,
    course_id: input.courseId,
    lesson_id: input.lessonId,
    lesson_type: input.lessonType,
    status: input.status,
    xp_earned: input.xpEarned ?? 0,
    mistakes: input.mistakes ?? 0,
    time_spent_seconds: input.timeSpentSeconds ?? 0,
    attempts: 1,
    completed_at: input.status === "completed" ? new Date().toISOString() : null,
  };

  await supabase.from("user_lesson_progress").upsert(row, {
    onConflict: "user_id,course_id,lesson_id",
  });
}

/** Registra un intento de lección (para medir dificultad). */
export async function recordLessonAttempt(input: {
  courseId: string;
  lessonId: string;
  lessonType: string;
  success: boolean;
  mistakes?: number;
  heartsLost?: number;
  energySpent?: number;
  usedHint?: boolean;
  usedFullHelp?: boolean;
  usedSolution?: boolean;
  usedAiMentor?: boolean;
  timeSpentSeconds?: number;
}) {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return;

  await supabase.from("lesson_attempts").insert({
    user_id: user.id,
    course_id: input.courseId,
    lesson_id: input.lessonId,
    lesson_type: input.lessonType,
    success: input.success,
    mistakes: input.mistakes ?? 0,
    hearts_lost: input.heartsLost ?? 0,
    energy_spent: input.energySpent ?? 0,
    used_hint: input.usedHint ?? false,
    used_full_help: input.usedFullHelp ?? false,
    used_solution: input.usedSolution ?? false,
    used_ai_mentor: input.usedAiMentor ?? false,
    time_spent_seconds: input.timeSpentSeconds ?? 0,
    finished_at: new Date().toISOString(),
  });
}
