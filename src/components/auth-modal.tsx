"use client";

import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { signInWithEmail, signUpWithEmail } from "@/lib/supabase/auth-actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";

export function AuthModal({
  open,
  onOpenChange,
  defaultTab = "login",
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  defaultTab?: "login" | "signup";
}) {
  const [tab, setTab] = useState<"login" | "signup">(defaultTab);

  useEffect(() => {
    if (open) setTab(defaultTab);
  }, [open, defaultTab]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="border-border bg-card/95 backdrop-blur sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="font-logo">ALINE</DialogTitle>
          <DialogDescription>
            Crea tu cuenta o inicia sesión con email y contraseña.
          </DialogDescription>
        </DialogHeader>

        <Tabs value={tab} onValueChange={(v) => setTab(v as "login" | "signup")}>
          <TabsList className="grid w-full grid-cols-2 bg-secondary/60">
            <TabsTrigger value="login">Iniciar sesión</TabsTrigger>
            <TabsTrigger value="signup">Crear cuenta</TabsTrigger>
          </TabsList>
          <TabsContent value="login" className="mt-5">
            <LoginForm onDone={() => onOpenChange(false)} />
          </TabsContent>
          <TabsContent value="signup" className="mt-5">
            <SignupForm
              onDone={() => onOpenChange(false)}
              onExistingAccount={() => setTab("login")}
            />
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}

function LoginForm({ onDone }: { onDone: () => void }) {
  const router = useRouter();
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
    onDone();
    router.push("/dashboard");
  };

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="modal-login-email">Email</Label>
        <Input
          id="modal-login-email"
          type="email"
          required
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="tu@lab.com"
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="modal-login-password">Contraseña</Label>
        <Input
          id="modal-login-password"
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

function SignupForm({
  onDone,
  onExistingAccount,
}: {
  onDone: () => void;
  onExistingAccount: () => void;
}) {
  const router = useRouter();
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
      if (result.message.includes("confirmar")) onExistingAccount();
      return;
    }

    toast.success(result.message);
    onDone();
    router.push("/dashboard");
  };

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="modal-signup-username">Nombre de científico</Label>
        <Input
          id="modal-signup-username"
          required
          minLength={2}
          autoComplete="nickname"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          placeholder="Dr. ATCG"
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="modal-signup-email">Email</Label>
        <Input
          id="modal-signup-email"
          type="email"
          required
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="tu@lab.com"
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="modal-signup-password">Contraseña</Label>
        <Input
          id="modal-signup-password"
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
