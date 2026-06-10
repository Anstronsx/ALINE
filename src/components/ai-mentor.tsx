"use client";

import { useState } from "react";
import { BatteryCharging, Bot, Loader2, Send, Sparkles, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useGame } from "@/lib/game";

// Cada pregunta al mentor cuesta energía.
const MENTOR_ENERGY_COST = 3;

export type MentorContext = {
  missionTitle: string;
  narrative: string;
  objective: string;
  language: "python" | "bash";
  userCode: string;
};

type Msg = { role: "user" | "assistant"; content: string };

export function AiMentor({ context }: { context: MentorContext }) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [input, setInput] = useState("");
  const { state: game, spendEnergy } = useGame();
  const [messages, setMessages] = useState<Msg[]>([
    {
      role: "assistant",
      content: `🧬 ¡Hola! Soy tu AI-Mentor. No te daré la respuesta, pero sí pistas ingeniosas. Cada pista cuesta ${MENTOR_ENERGY_COST} ⚡ de energía. ¿Qué parte del desafío te bloquea?`,
    },
  ]);

  const send = async () => {
    const text = input.trim();
    if (!text || busy) return;
    const charge = spendEnergy(MENTOR_ENERGY_COST);
    if (!charge.ok) {
      toast.error(charge.reason);
      return;
    }
    setInput("");
    const next = [...messages, { role: "user" as const, content: text }];
    setMessages(next);
    setBusy(true);

    try {
      const res = await fetch("/api/ai-mentor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...context,
          userMessage: text,
          history: messages.slice(-10),
        }),
      });

      if (!res.ok) throw new Error("Error del servidor");
      const { reply } = (await res.json()) as { reply: string };
      setMessages([...next, { role: "assistant", content: reply }]);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Error desconocido";
      toast.error(msg);
      // Respuesta local de fallback
      setMessages([
        ...next,
        {
          role: "assistant",
          content:
            "💡 Pista: revisa la sintaxis de tu código y asegúrate de que el nombre de variables y funciones sea correcto. Compara tu salida con lo que pide el objetivo.",
        },
      ]);
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      {!open && (
        <button
          onClick={() => setOpen(true)}
          className="fixed bottom-6 right-6 z-50 flex items-center gap-2 rounded-full bg-accent px-5 py-3 font-semibold text-accent-foreground shadow-lg glow-cyan transition hover:scale-105"
          aria-label="Abrir AI-Mentor"
        >
          <Sparkles className="h-4 w-4" />
          AI-Mentor
        </button>
      )}

      {open && (
        <div className="fixed bottom-6 right-6 z-50 flex h-[520px] w-[min(380px,calc(100vw-2rem))] flex-col rounded-2xl border border-accent/40 bg-card/95 shadow-2xl backdrop-blur">
          <header className="flex items-center justify-between border-b border-border px-4 py-3">
            <div className="flex items-center gap-2">
              <Bot className="h-5 w-5 text-accent" />
              <div>
                <p className="text-sm font-semibold">AI-Mentor</p>
                <p className="text-xs text-muted-foreground">
                  Tutor socrático · {MENTOR_ENERGY_COST} ⚡ por pista
                </p>
              </div>
            </div>
            <span className="inline-flex items-center gap-1 rounded-full border border-border bg-secondary/50 px-2 py-0.5 text-xs font-medium text-foreground">
              <BatteryCharging className="h-3.5 w-3.5 text-amber-500" /> {game.energy}
            </span>
            <button
              onClick={() => setOpen(false)}
              className="rounded-md p-1 hover:bg-secondary"
              aria-label="Cerrar"
            >
              <X className="h-4 w-4" />
            </button>
          </header>

          <div className="flex-1 space-y-3 overflow-y-auto px-4 py-4">
            {messages.map((m, i) => (
              <div key={i} className={m.role === "user" ? "flex justify-end" : "flex justify-start"}>
                {m.role === "user" ? (
                  <div className="max-w-[85%] rounded-2xl rounded-tr-sm bg-primary px-3 py-2 text-sm text-primary-foreground">
                    {m.content}
                  </div>
                ) : (
                  <div className="max-w-[90%] text-sm leading-relaxed text-foreground">
                    {m.content}
                  </div>
                )}
              </div>
            ))}
            {busy && (
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Loader2 className="h-3 w-3 animate-spin" /> Pensando una pista…
              </div>
            )}
          </div>

          <div className="border-t border-border p-3">
            <div className="relative">
              <Textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    send();
                  }
                }}
                placeholder="Pregunta tu duda…"
                className="min-h-[60px] resize-none pr-12"
                disabled={busy}
              />
              <Button
                size="icon"
                onClick={send}
                disabled={busy || !input.trim()}
                className="absolute bottom-2 right-2 h-8 w-8 bg-accent text-accent-foreground hover:opacity-90"
                aria-label="Enviar"
              >
                <Send className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
