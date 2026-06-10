"use client";

import { Suspense, useState } from "react";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { useRouter, useSearchParams } from "next/navigation";
import { signInWithEmail, signUpWithEmail } from "@/lib/supabase/auth-actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </main>
      }
    >
      <LoginPageContent />
    </Suspense>
  );
}

function LoginPageContent() {
  const searchParams = useSearchParams();
  const defaultTab = searchParams.get("tab") === "signup" ? "signup" : "login";
  const [tab, setTab] = useState<"login" | "signup">(defaultTab);

  return (
    <main className="relative flex min-h-screen items-center justify-center px-4">
      <div className="absolute inset-0 bg-grid opacity-25" aria-hidden />
      <div
        className="pointer-events-none absolute inset-0"
        aria-hidden
        style={{
          background:
            "radial-gradient(1000px 600px at 50% 30%, rgba(94,135,199,0.14), transparent 60%)",
        }}
      />

      <div className="relative w-full max-w-md">
        <div className="mb-8 text-center">
          <h1 className="font-logo text-3xl text-foreground">ALINE</h1>
          <p className="mt-2 text-sm text-muted-foreground">Plataforma de biología computacional</p>
        </div>

        <div className="rounded-2xl border border-border bg-card/95 p-6 backdrop-blur">
          <Tabs value={tab} onValueChange={(v) => setTab(v as "login" | "signup")}>
            <TabsList className="grid w-full grid-cols-2 bg-secondary/60">
              <TabsTrigger value="login">Iniciar sesión</TabsTrigger>
              <TabsTrigger value="signup">Crear cuenta</TabsTrigger>
            </TabsList>
            <TabsContent value="login" className="mt-5">
              <LoginForm />
            </TabsContent>
            <TabsContent value="signup" className="mt-5">
              <SignupForm onExistingAccount={() => setTab("login")} />
            </TabsContent>
          </Tabs>

          <p className="mt-4 text-center text-xs text-muted-foreground">
            Tu cuenta se guarda en Supabase. Google estará disponible más adelante.
          </p>
        </div>
      </div>
    </main>
  );
}

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    const result = await signInWithEmail(email, password);
    setBusy(false);
    if (!result.ok) return toast.error(result.message);
    toast.success(result.message);
    const next = searchParams.get("next") ?? "/dashboard";
    router.push(next);
  };

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="login-email">Email</Label>
        <Input
          id="login-email"
          type="email"
          required
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="tu@lab.com"
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="login-password">Contraseña</Label>
        <Input
          id="login-password"
          type="password"
          required
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="••••••••"
        />
      </div>
      <Button
        type="submit"
        disabled={busy}
        className="w-full bg-primary text-primary-foreground hover:opacity-90 glow-neon"
      >
        {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : "Entrar al laboratorio"}
      </Button>
    </form>
  );
}

function SignupForm({ onExistingAccount }: { onExistingAccount: () => void }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password.length < 6) return toast.error("La contraseña debe tener al menos 6 caracteres.");
    setBusy(true);
    const result = await signUpWithEmail(email, password, {
      username,
      display_name: username,
    });
    setBusy(false);

    if (!result.ok) {
      toast.error(result.message);
      if (result.message.includes("Ya tenías cuenta") || result.message.includes("Iniciar sesión")) {
        onExistingAccount();
      }
      return;
    }

    toast.success(result.message);
    if (result.isNewUser || result.message.includes("Sesión iniciada")) {
      const next = searchParams.get("next") ?? "/dashboard";
      router.push(next);
      return;
    }
    onExistingAccount();
  };

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="signup-username">Nombre de científico</Label>
        <Input
          id="signup-username"
          required
          minLength={2}
          autoComplete="nickname"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          placeholder="Dr. ATCG"
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="signup-email">Email</Label>
        <Input
          id="signup-email"
          type="email"
          required
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="tu@lab.com"
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="signup-password">Contraseña</Label>
        <Input
          id="signup-password"
          type="password"
          required
          minLength={6}
          autoComplete="new-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Mínimo 6 caracteres"
        />
      </div>
      <Button
        type="submit"
        disabled={busy}
        className="w-full bg-accent text-accent-foreground hover:opacity-90 glow-cyan"
      >
        {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : "Crear mi perfil"}
      </Button>
    </form>
  );
}
