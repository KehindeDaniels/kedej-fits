"use client";

import { useSyncExternalStore } from "react";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { addLine, parseLines, removeLine, setQuantity, type BagLine } from "@/lib/bag";

interface BagState {
  lines: BagLine[];
  add: (line: BagLine) => void;
  setQuantity: (key: string, quantity: number) => void;
  remove: (key: string) => void;
}

/** The bag, kept on this device. If storage is unavailable it lasts for the visit. */
export const useBag = create<BagState>()(
  persist(
    (set) => ({
      lines: [],
      add: (line) => set((s) => ({ lines: addLine(s.lines, line) })),
      setQuantity: (key, quantity) => set((s) => ({ lines: setQuantity(s.lines, key, quantity) })),
      remove: (key) => set((s) => ({ lines: removeLine(s.lines, key) })),
    }),
    {
      name: "kedej:bag",
      version: 1,
      partialize: (s) => ({ lines: s.lines }),
      // Whatever storage holds is untrusted: an older version, or edited by hand.
      merge: (stored, current) => ({
        ...current,
        lines: parseLines((stored as { lines?: unknown } | undefined)?.lines),
      }),
    },
  ),
);

const noSubscribe = () => () => {};

/** False during the server render and hydration, when the stored bag isn't known yet. */
export function useHydrated() {
  return useSyncExternalStore(
    noSubscribe,
    () => true,
    () => false,
  );
}
