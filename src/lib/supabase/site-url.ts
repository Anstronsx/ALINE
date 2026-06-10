/** URL pública de la app (sin barra final). Usada en emails de confirmación. */
function vercelOrigin() {
  const host = process.env.VERCEL_URL?.replace(/\/$/, "");
  if (!host) return null;
  return host.startsWith("http") ? host : `https://${host}`;
}

export function getSiteUrl() {
  if (typeof window !== "undefined") {
    return (
      process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") || window.location.origin
    );
  }

  return (
    process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ||
    vercelOrigin() ||
    "http://localhost:3000"
  );
}

export function getAuthCallbackUrl() {
  return `${getSiteUrl()}/auth/callback`;
}
