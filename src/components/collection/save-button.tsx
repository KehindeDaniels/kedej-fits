"use client";

import { useSyncExternalStore } from "react";
import { Heart } from "lucide-react";

/*
 * Saved pieces are per-device until accounts exist (brief §23 — loginless).
 * Storage can be unavailable (private mode), so every access is guarded.
 */
const KEY = "kedej:saved";
const CHANGE = "kedej:saved-change";

function readSaved(): string[] {
  try {
    const raw = window.localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as string[]) : [];
  } catch {
    return [];
  }
}

function subscribe(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener(CHANGE, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(CHANGE, onChange);
  };
}

const TONE = {
  /** Beside text on a dark section. */
  dark: "-m-2.5 size-11 text-ivory/80 hover:text-ivory focus-visible:outline-ivory",
  /** Floating over a product image. */
  overlay:
    "size-11 rounded-full bg-ivory/85 text-ink backdrop-blur-sm hover:bg-ivory focus-visible:outline-ink",
};

export function SaveButton({
  productId,
  name,
  tone = "dark",
  className = "",
}: {
  productId: string;
  name: string;
  tone?: keyof typeof TONE;
  className?: string;
}) {
  const saved = useSyncExternalStore(
    subscribe,
    () => readSaved().includes(productId),
    () => false,
  );

  const toggle = () => {
    try {
      const list = readSaved().filter((id) => id !== productId);
      window.localStorage.setItem(KEY, JSON.stringify(saved ? list : [...list, productId]));
    } catch {
      /* Storage unavailable — nothing to persist. */
    }
    window.dispatchEvent(new Event(CHANGE));
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={saved}
      aria-label={saved ? `Remove ${name} from saved` : `Save ${name}`}
      className={`flex shrink-0 items-center justify-center transition-colors focus-visible:outline-1 focus-visible:outline-offset-2 ${TONE[tone]} ${className}`}
    >
      <Heart
        className={`size-4.5 transition-transform duration-300 ${saved ? "scale-110 fill-gold text-gold" : ""}`}
        strokeWidth={1.25}
      />
    </button>
  );
}
