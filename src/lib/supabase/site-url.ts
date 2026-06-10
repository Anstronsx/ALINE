/** URL pública de la app (sin barra final). Usada en emails de confirmación. */
export function getSiteUrl() {
  if (typeof window !== "undefined") {
    return (
      process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") || window.location.origin
    );
  }

  return (
    process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ||
    process.env.VERCEL_URL?.replace(/\/$/, "") ||
    "http://localhost:3000"
  );
}

export function getAuthCallbackUrl() {
  return `${getSiteUrl()}/auth/callback`;
}
