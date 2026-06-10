"use client";

import { useCallback, useEffect, useState } from "react";

const STORAGE_KEY = "aline:game";
const EVENT = "aline:game-changed";
const MAX_HEARTS = 10;
const DAILY_HEART_RECHARGE = 5;
const DAILY_ENERGY_RECHARGE = 20;

export type CardId = "shield" | "xp_boost";
export type AidId = "hint" | "full_help";

export type GameState = {
  hearts: number;
  energy: number;
  lastDailyRefill: string; // YYYY-MM-DD
  cards: Record<CardId, number>;
  aids: Record<AidId, number>;
  merchOwned: Record<string, number>;
  effects: {
    shieldCharges: number;
    xpBoostLessons: number;
  };
};

type PurchaseResult = { ok: true } | { ok: false; reason: string };

function todayIso() {
  return new Date().toISOString().slice(0, 10);
}

function diffDays(fromIso: string, toIso: string) {
  const from = new Date(`${fromIso}T00:00:00Z`).getTime();
  const to = new Date(`${toIso}T00:00:00Z`).getTime();
  return Math.max(0, Math.floor((to - from) / 86_400_000));
}

function defaultState(): GameState {
  return {
    hearts: MAX_HEARTS,
    energy: 40,
    lastDailyRefill: todayIso(),
    cards: { shield: 1, xp_boost: 1 },
    aids: { hint: 1, full_help: 0 },
    merchOwned: {},
    effects: { shieldCharges: 0, xpBoostLessons: 0 },
  };
}

function applyDailyRefill(state: GameState): GameState {
  const today = todayIso();
  const days = diffDays(state.lastDailyRefill, today);
  if (days <= 0) return state;
  return {
    ...state,
    hearts: Math.min(MAX_HEARTS, state.hearts + DAILY_HEART_RECHARGE * days),
    energy: Math.min(500, state.energy + DAILY_ENERGY_RECHARGE * days),
    lastDailyRefill: today,
  };
}

function readRaw(): GameState {
  if (typeof window === "undefined") return defaultState();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultState();
    const parsed = JSON.parse(raw) as Partial<GameState>;
    const base = defaultState();
    return applyDailyRefill({
      ...base,
      ...parsed,
      cards: { ...base.cards, ...(parsed.cards ?? {}) },
      aids: { ...base.aids, ...(parsed.aids ?? {}) },
      effects: { ...base.effects, ...(parsed.effects ?? {}) },
      merchOwned: { ...base.merchOwned, ...(parsed.merchOwned ?? {}) },
    });
  } catch {
    return defaultState();
  }
}

function write(state: GameState) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  window.dispatchEvent(new Event(EVENT));
}

export function useGame() {
  const [state, setState] = useState<GameState>(defaultState());

  useEffect(() => {
    const next = readRaw();
    setState(next);
    write(next);
    const onChange = () => setState(readRaw());
    window.addEventListener(EVENT, onChange);
    window.addEventListener("storage", onChange);
    return () => {
      window.removeEventListener(EVENT, onChange);
      window.removeEventListener("storage", onChange);
    };
  }, []);

  const update = useCallback((updater: (prev: GameState) => GameState) => {
    const next = updater(readRaw());
    write(next);
    setState(next);
    return next;
  }, []);

  const refillHeartWithEnergy = useCallback((): PurchaseResult => {
    const COST = 8;
    const next = readRaw();
    if (next.hearts >= MAX_HEARTS) return { ok: false, reason: "Ya tienes corazones completos." };
    if (next.energy < COST) return { ok: false, reason: "No tienes suficiente energía." };
    update((prev) => ({ ...prev, hearts: Math.min(MAX_HEARTS, prev.hearts + 1), energy: prev.energy - COST }));
    return { ok: true };
  }, [update]);

  const registerMistake = useCallback(() => {
    let protectedByShield = false;
    const next = update((prev) => {
      if (prev.effects.shieldCharges > 0) {
        protectedByShield = true;
        return {
          ...prev,
          effects: { ...prev.effects, shieldCharges: prev.effects.shieldCharges - 1 },
        };
      }
      return { ...prev, hearts: Math.max(0, prev.hearts - 1) };
    });
    return { protectedByShield, heartsLeft: next.hearts };
  }, [update]);

  const spendEnergy = useCallback(
    (amount: number): PurchaseResult => {
      const curr = readRaw();
      if (curr.energy < amount) {
        return { ok: false, reason: `Necesitas ${amount} de energía y solo tienes ${curr.energy}.` };
      }
      update((prev) => ({ ...prev, energy: Math.max(0, prev.energy - amount) }));
      return { ok: true };
    },
    [update],
  );

  const buyAid = useCallback(
    (id: AidId): PurchaseResult => {
      const price = id === "hint" ? 12 : 25;
      const curr = readRaw();
      if (curr.energy < price) return { ok: false, reason: "No tienes suficiente energía." };
      update((prev) => ({
        ...prev,
        energy: prev.energy - price,
        aids: { ...prev.aids, [id]: prev.aids[id] + 1 },
      }));
      return { ok: true };
    },
    [update],
  );

  const useAid = useCallback(
    (id: AidId): PurchaseResult => {
      const curr = readRaw();
      if (curr.aids[id] <= 0) return { ok: false, reason: "No tienes ayudas disponibles." };
      update((prev) => ({ ...prev, aids: { ...prev.aids, [id]: Math.max(0, prev.aids[id] - 1) } }));
      return { ok: true };
    },
    [update],
  );

  const buyCard = useCallback(
    (id: CardId): PurchaseResult => {
      const price = id === "shield" ? 18 : 22;
      const curr = readRaw();
      if (curr.energy < price) return { ok: false, reason: "No tienes suficiente energía." };
      update((prev) => ({
        ...prev,
        energy: prev.energy - price,
        cards: { ...prev.cards, [id]: prev.cards[id] + 1 },
      }));
      return { ok: true };
    },
    [update],
  );

  const activateCard = useCallback(
    (id: CardId): PurchaseResult => {
      const curr = readRaw();
      if (curr.cards[id] <= 0) return { ok: false, reason: "No tienes cartas de ese tipo." };
      update((prev) => ({
        ...prev,
        cards: { ...prev.cards, [id]: Math.max(0, prev.cards[id] - 1) },
        effects:
          id === "shield"
            ? { ...prev.effects, shieldCharges: prev.effects.shieldCharges + 1 }
            : { ...prev.effects, xpBoostLessons: prev.effects.xpBoostLessons + 1 },
      }));
      return { ok: true };
    },
    [update],
  );

  const applyXpBonus = useCallback(
    (baseXp: number) => {
      let finalXp = baseXp;
      update((prev) => {
        if (prev.effects.xpBoostLessons <= 0) return prev;
        finalXp = Math.round(baseXp * 1.5);
        return {
          ...prev,
          effects: { ...prev.effects, xpBoostLessons: prev.effects.xpBoostLessons - 1 },
        };
      });
      return finalXp;
    },
    [update],
  );

  const buyMerch = useCallback(
    (itemId: string, energyCost: number): PurchaseResult => {
      const curr = readRaw();
      if (curr.energy < energyCost) return { ok: false, reason: "No tienes suficiente energía." };
      update((prev) => ({
        ...prev,
        energy: prev.energy - energyCost,
        merchOwned: { ...prev.merchOwned, [itemId]: (prev.merchOwned[itemId] ?? 0) + 1 },
      }));
      return { ok: true };
    },
    [update],
  );

  const devAddEnergy = useCallback((amount: number) => {
    update((prev) => ({ ...prev, energy: Math.min(500, prev.energy + amount) }));
  }, [update]);

  const devAddHearts = useCallback((amount: number) => {
    update((prev) => ({ ...prev, hearts: Math.min(MAX_HEARTS, prev.hearts + amount) }));
  }, [update]);

  return {
    state,
    maxHearts: MAX_HEARTS,
    refillHeartWithEnergy,
    registerMistake,
    spendEnergy,
    buyAid,
    useAid,
    buyCard,
    activateCard,
    applyXpBonus,
    buyMerch,
    devAddEnergy,
    devAddHearts,
  };
}
