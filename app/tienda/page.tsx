"use client";

import { useMemo } from "react";
import {
  BatteryCharging,
  Gift,
  Heart,
  Shield,
  Sparkles,
  Store,
  WandSparkles,
} from "lucide-react";
import { toast } from "sonner";
import { AppShell } from "@/components/app-shell";
import { Button } from "@/components/ui/button";
import { useGame } from "@/lib/game";

const MERCH = [
  { id: "gorra_aline", name: "Gorra Aline", energy: 40 },
  { id: "hoodie_aline", name: "Hoodie Aline", energy: 120 },
  { id: "camiseta_aline", name: "Camiseta Aline", energy: 70 },
  { id: "sticker_pack", name: "Sticker Pack Aline", energy: 25 },
];

export default function TiendaPage() {
  const game = useGame();

  const premium = useMemo(
    () => [
      { name: "Pack corazones x10", detail: "Compra directa con dinero real", cta: "Comprar (Próximamente)" },
      { name: "Pack energía x100", detail: "Compra directa con dinero real", cta: "Comprar (Próximamente)" },
    ],
    [],
  );

  const onRefillHeart = () => {
    const res = game.refillHeartWithEnergy();
    if (!res.ok) return toast.error(res.reason);
    toast.success("Corazón recargado usando energía.");
  };

  return (
    <AppShell active="tienda">
      <div className="mb-8 flex items-center gap-3">
        <span className="grid h-12 w-12 place-items-center rounded-xl border border-accent/30 bg-accent/10 text-accent">
          <Store className="h-6 w-6" />
        </span>
        <div>
          <h1 className="font-display text-3xl font-bold">Tienda Aline</h1>
          <p className="text-sm text-muted-foreground">
            Gestiona corazones, energía, cartas, ayudas y merchandising del juego.
          </p>
        </div>
      </div>

      <section className="grid gap-4 md:grid-cols-3">
        <div className="rounded-2xl border border-border bg-card/70 p-5 backdrop-blur">
          <p className="text-xs uppercase tracking-wider text-muted-foreground">Corazones</p>
          <p className="mt-2 flex items-center gap-2 font-display text-3xl font-bold">
            <Heart className="h-6 w-6 text-rose-500" /> {game.state.hearts}/10
          </p>
          <p className="mt-2 text-xs text-muted-foreground">
            Se recargan +5 cada día automáticamente.
          </p>
          <Button onClick={onRefillHeart} className="mt-4 w-full bg-primary text-primary-foreground">
            Recargar 1 corazón (8 energía)
          </Button>
        </div>

        <div className="rounded-2xl border border-border bg-card/70 p-5 backdrop-blur">
          <p className="text-xs uppercase tracking-wider text-muted-foreground">Energía</p>
          <p className="mt-2 flex items-center gap-2 font-display text-3xl font-bold">
            <BatteryCharging className="h-6 w-6 text-amber-500" /> {game.state.energy}
          </p>
          <p className="mt-2 text-xs text-muted-foreground">
            Úsala para recargar vidas, comprar cartas, ayudas y artículos.
          </p>
          <Button
            variant="outline"
            onClick={() => {
              game.devAddEnergy(50);
              toast.success("Energía añadida para desarrollo (+50).");
            }}
            className="mt-4 w-full"
          >
            Añadir energía (modo desarrollo)
          </Button>
        </div>

        <div className="rounded-2xl border border-border bg-card/70 p-5 backdrop-blur">
          <p className="text-xs uppercase tracking-wider text-muted-foreground">Efectos activos</p>
          <div className="mt-3 space-y-2 text-sm">
            <p className="flex items-center gap-2">
              <Shield className="h-4 w-4 text-sky-500" /> Escudo anti-fallo:{" "}
              <strong>{game.state.effects.shieldCharges}</strong>
            </p>
            <p className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-violet-500" /> Bonus XP (x1.5):{" "}
              <strong>{game.state.effects.xpBoostLessons}</strong>
            </p>
          </div>
        </div>
      </section>

      <section className="mt-6 grid gap-5 xl:grid-cols-2">
        <div className="rounded-2xl border border-border bg-card/70 p-5 backdrop-blur">
          <h2 className="font-display text-xl font-semibold">Cartas de atributos</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Activa ventajas para retos difíciles.
          </p>
          <div className="mt-4 space-y-3">
            <div className="rounded-xl border border-border bg-background/50 p-4">
              <p className="font-medium">Carta: No te quemaste (Escudo)</p>
              <p className="mt-1 text-xs text-muted-foreground">
                Evita perder un corazón en el próximo error.
              </p>
              <p className="mt-2 text-xs text-muted-foreground">
                Inventario: {game.state.cards.shield}
              </p>
              <div className="mt-3 flex gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    const r = game.buyCard("shield");
                    if (!r.ok) return toast.error(r.reason);
                    toast.success("Carta Escudo comprada.");
                  }}
                >
                  Comprar (18 energía)
                </Button>
                <Button
                  size="sm"
                  onClick={() => {
                    const r = game.activateCard("shield");
                    if (!r.ok) return toast.error(r.reason);
                    toast.success("Carta Escudo activada.");
                  }}
                >
                  Activar
                </Button>
              </div>
            </div>

            <div className="rounded-xl border border-border bg-background/50 p-4">
              <p className="font-medium">Carta: Más experiencia</p>
              <p className="mt-1 text-xs text-muted-foreground">
                Próxima lección completada otorga +50% XP.
              </p>
              <p className="mt-2 text-xs text-muted-foreground">
                Inventario: {game.state.cards.xp_boost}
              </p>
              <div className="mt-3 flex gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    const r = game.buyCard("xp_boost");
                    if (!r.ok) return toast.error(r.reason);
                    toast.success("Carta XP Boost comprada.");
                  }}
                >
                  Comprar (22 energía)
                </Button>
                <Button
                  size="sm"
                  onClick={() => {
                    const r = game.activateCard("xp_boost");
                    if (!r.ok) return toast.error(r.reason);
                    toast.success("Carta XP Boost activada.");
                  }}
                >
                  Activar
                </Button>
              </div>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-border bg-card/70 p-5 backdrop-blur">
          <h2 className="font-display text-xl font-semibold">Ayudas para juegos difíciles</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Compra pistas parciales o ayudas completas.
          </p>
          <div className="mt-4 space-y-3">
            <div className="rounded-xl border border-border bg-background/50 p-4">
              <p className="font-medium">Pista parcial</p>
              <p className="mt-1 text-xs text-muted-foreground">
                Revela la respuesta esperada de forma resumida.
              </p>
              <p className="mt-2 text-xs text-muted-foreground">Inventario: {game.state.aids.hint}</p>
              <Button
                size="sm"
                className="mt-3"
                onClick={() => {
                  const r = game.buyAid("hint");
                  if (!r.ok) return toast.error(r.reason);
                  toast.success("Pista parcial comprada.");
                }}
              >
                Comprar (12 energía)
              </Button>
            </div>

            <div className="rounded-xl border border-border bg-background/50 p-4">
              <p className="font-medium">Ayuda completa</p>
              <p className="mt-1 text-xs text-muted-foreground">
                Rellena automáticamente la solución del reto actual.
              </p>
              <p className="mt-2 text-xs text-muted-foreground">
                Inventario: {game.state.aids.full_help}
              </p>
              <Button
                size="sm"
                className="mt-3"
                onClick={() => {
                  const r = game.buyAid("full_help");
                  if (!r.ok) return toast.error(r.reason);
                  toast.success("Ayuda completa comprada.");
                }}
              >
                Comprar (25 energía)
              </Button>
            </div>
          </div>
        </div>
      </section>

      <section className="mt-6 rounded-2xl border border-border bg-card/70 p-5 backdrop-blur">
        <h2 className="font-display text-xl font-semibold">Merchandising Aline</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Gorras, ropa y accesorios comprables con energía del juego.
        </p>
        <div className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-4">
          {MERCH.map((item) => (
            <div key={item.id} className="rounded-xl border border-border bg-background/50 p-4">
              <p className="font-medium">{item.name}</p>
              <p className="mt-1 text-xs text-muted-foreground">
                Tienes: {game.state.merchOwned[item.id] ?? 0}
              </p>
              <Button
                size="sm"
                className="mt-3 w-full"
                onClick={() => {
                  const r = game.buyMerch(item.id, item.energy);
                  if (!r.ok) return toast.error(r.reason);
                  toast.success(`${item.name} comprado.`);
                }}
              >
                <Gift className="mr-1.5 h-4 w-4" /> Comprar ({item.energy} energía)
              </Button>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-6 rounded-2xl border border-border bg-card/70 p-5 backdrop-blur">
        <h2 className="font-display text-xl font-semibold">Compra con dinero real</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Corazones y energía premium (flujo de pago a integrar).
        </p>
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          {premium.map((pack) => (
            <div key={pack.name} className="rounded-xl border border-border bg-background/50 p-4">
              <p className="font-medium">{pack.name}</p>
              <p className="mt-1 text-xs text-muted-foreground">{pack.detail}</p>
              <Button size="sm" variant="outline" className="mt-3 w-full" disabled>
                <WandSparkles className="mr-1.5 h-4 w-4" /> {pack.cta}
              </Button>
            </div>
          ))}
        </div>
      </section>
    </AppShell>
  );
}
