"use client";

import { useCallback, useEffect, useState } from "react";
import { COURSES } from "@/data/courses";

const STORAGE_KEY = "aline:progress";
const EVENT = "aline:progress-changed";

export type ProgressState = {
  /** Claves "courseId:lessonId" de lecciones completadas. */
  completed: Record<string, number>; // valor = XP ganado
};

function read(): ProgressState {
  if (typeof window === "undefined") return { completed: {} };
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { completed: {} };
    return JSON.parse(raw) as ProgressState;
  } catch {
    return { completed: {} };
  }
}

function write(state: ProgressState) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  window.dispatchEvent(new Event(EVENT));
}

export function lessonKey(courseId: string, lessonId: string) {
  return `${courseId}:${lessonId}`;
}

export function markLessonComplete(courseId: string, lessonId: string, xp: number) {
  const state = read();
  state.completed[lessonKey(courseId, lessonId)] = xp;
  write(state);
}

export function totalXp(state: ProgressState) {
  return Object.values(state.completed).reduce((a, b) => a + b, 0);
}

export function courseProgress(state: ProgressState, courseId: string) {
  const course = COURSES.find((c) => c.id === courseId);
  if (!course) return { done: 0, total: 0, pct: 0 };
  const done = course.lessons.filter(
    (l) => state.completed[lessonKey(courseId, l.id)] !== undefined,
  ).length;
  const total = course.lessons.length;
  return { done, total, pct: total === 0 ? 0 : Math.round((done / total) * 100) };
}

/** Hook reactivo: se actualiza cuando cambia el progreso en cualquier parte. */
export function useProgress() {
  const [state, setState] = useState<ProgressState>({ completed: {} });

  useEffect(() => {
    setState(read());
    const onChange = () => setState(read());
    window.addEventListener(EVENT, onChange);
    window.addEventListener("storage", onChange);
    return () => {
      window.removeEventListener(EVENT, onChange);
      window.removeEventListener("storage", onChange);
    };
  }, []);

  const complete = useCallback((courseId: string, lessonId: string, xp: number) => {
    markLessonComplete(courseId, lessonId, xp);
  }, []);

  const isComplete = useCallback(
    (courseId: string, lessonId: string) =>
      state.completed[lessonKey(courseId, lessonId)] !== undefined,
    [state],
  );

  return {
    state,
    xp: totalXp(state),
    completedCount: Object.keys(state.completed).length,
    complete,
    isComplete,
    courseProgress: (courseId: string) => courseProgress(state, courseId),
  };
}
