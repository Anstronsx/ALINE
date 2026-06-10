import { supabase } from "@/lib/supabase/client";
import { trackAuthEvent } from "@/lib/supabase/tracking";
import { getAuthCallbackUrl } from "@/lib/supabase/site-url";

export type AuthResult =
  | { ok: true; isNewUser: boolean; message: string }
  | { ok: false; message: string };

function isAlreadyRegistered(message: string) {
  const m = message.toLowerCase();
  return (
    m.includes("already registered") ||
    m.includes("already been registered") ||
    m.includes("user already exists")
  );
}

function friendlyAuthError(message: string) {
  const m = message.toLowerCase();
  if (m.includes("invalid login credentials")) {
    return "Email o contraseña incorrectos.";
  }
  if (m.includes("email not confirmed")) {
    return "Confirma tu email antes de entrar (revisa tu bandeja de entrada).";
  }
  if (isAlreadyRegistered(message)) {
    return "Este email ya tiene cuenta. Usa «Iniciar sesión» con tu contraseña.";
  }
  return message;
}

/** Inicia sesión con email y contraseña (Supabase Auth). */
export async function signInWithEmail(email: string, password: string): Promise<AuthResult> {
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) {
    return { ok: false, message: friendlyAuthError(error.message) };
  }

  await trackAuthEvent("login", "email");
  return { ok: true, isNewUser: false, message: "¡Bienvenido de vuelta!" };
}

/** Crea cuenta en Supabase; si ya existe, inicia sesión con la misma contraseña. */
export async function signUpWithEmail(
  email: string,
  password: string,
  metadata?: { username?: string; display_name?: string },
): Promise<AuthResult> {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      emailRedirectTo: getAuthCallbackUrl(),
      data: {
        username: metadata?.username,
        display_name: metadata?.display_name ?? metadata?.username,
      },
    },
  });

  if (error) {
    if (isAlreadyRegistered(error.message)) {
      const login = await signInWithEmail(email, password);
      if (login.ok) {
        return { ...login, message: "Ya tenías cuenta. Sesión iniciada." };
      }
      return login;
    }
    return { ok: false, message: friendlyAuthError(error.message) };
  }

  if (data.session) {
    await trackAuthEvent("login", "email");
    return { ok: true, isNewUser: true, message: "¡Cuenta creada! Bienvenido a Aline." };
  }

  const login = await supabase.auth.signInWithPassword({ email, password });
  if (login.data.session) {
    await trackAuthEvent("login", "email");
    return { ok: true, isNewUser: false, message: "Ya tenías cuenta. Sesión iniciada." };
  }

  if (login.error && login.error.message.toLowerCase().includes("email not confirmed")) {
    return {
      ok: false,
      message:
        "Cuenta creada. Revisa tu email para confirmarla y luego inicia sesión aquí.",
    };
  }

  return {
    ok: false,
    message: "Cuenta creada. Revisa tu email para confirmarla y luego inicia sesión.",
  };
}
