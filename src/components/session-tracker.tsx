"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import {
  endUserSession,
  startUserSession,
  trackPageView,
} from "@/lib/supabase/tracking";

/** Registra sesión, páginas visitadas y cierre al salir (usuarios autenticados). */
export function SessionTracker({ userId }: { userId: string | null }) {
  const pathname = usePathname();

  useEffect(() => {
    if (!userId) return;

    const existing = sessionStorage.getItem("aline:session_id");
    if (!existing) {
      void startUserSession(pathname || "/");
    }
  }, [userId, pathname]);

  useEffect(() => {
    if (!userId || !pathname) return;
    void trackPageView(pathname, typeof document !== "undefined" ? document.title : undefined);
  }, [userId, pathname]);

  useEffect(() => {
    if (!userId) return;

    const onLeave = () => {
      void endUserSession(pathname || "/");
    };

    window.addEventListener("beforeunload", onLeave);
    return () => {
      window.removeEventListener("beforeunload", onLeave);
      void endUserSession(pathname || "/");
    };
  }, [userId, pathname]);

  return null;
}
