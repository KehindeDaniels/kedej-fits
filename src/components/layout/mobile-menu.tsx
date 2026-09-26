"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { Menu, X } from "lucide-react";

interface MobileMenuProps {
  links: { label: string; href: string }[];
  /** Override the trigger button's own classes (default hides it at `lg`). */
  triggerClassName?: string;
  /** Override the trigger icon's size/color classes (default "size-6"). */
  iconClassName?: string;
  iconStrokeWidth?: number;
}

export function MobileMenu({
  links,
  triggerClassName = "lg:hidden",
  iconClassName = "size-6",
  iconStrokeWidth = 1.5,
}: MobileMenuProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (!isOpen) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsOpen(false);
    };
    document.addEventListener("keydown", onKeyDown);

    const { overflow } = document.body.style;
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = overflow;
    };
  }, [isOpen]);

  return (
    <>
      <button
        type="button"
        aria-label="Open menu"
        aria-expanded={isOpen}
        aria-controls="mobile-menu"
        onClick={() => setIsOpen(true)}
        className={triggerClassName}
      >
        <Menu className={iconClassName} strokeWidth={iconStrokeWidth} />
      </button>

      {/*
        Portaled to document.body — this panel is a normal solid-color
        overlay and must not inherit the nav's mix-blend-mode: difference
        (it's not "on top of the photo," it's its own opaque UI surface).
      */}
      {mounted &&
        createPortal(
          <div
            id="mobile-menu"
            role="dialog"
            aria-modal="true"
            aria-label="Site menu"
            className={`fixed inset-0 z-50 lg:hidden ${isOpen ? "" : "pointer-events-none"}`}
          >
            <button
              type="button"
              aria-label="Close menu"
              onClick={() => setIsOpen(false)}
              className={`absolute inset-0 bg-ink/50 transition-opacity duration-300 ${
                isOpen ? "opacity-100" : "opacity-0"
              }`}
            />

            <div
              className={`absolute inset-y-0 right-0 flex w-[85%] max-w-sm flex-col bg-ivory px-6 py-5 text-ink shadow-xl transition-transform duration-300 ease-out sm:px-8 ${
                isOpen ? "translate-x-0" : "translate-x-full"
              }`}
            >
              <div className="flex items-center justify-end">
                <button
                  type="button"
                  aria-label="Close menu"
                  onClick={() => setIsOpen(false)}
                >
                  <X className="size-6" strokeWidth={1.5} />
                </button>
              </div>

              <ul className="mt-10 flex flex-col gap-6 font-display text-2xl">
                {links.map((link) => (
                  <li key={link.href}>
                    <Link href={link.href} onClick={() => setIsOpen(false)}>
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>

              <Link
                href="/bespoke"
                onClick={() => setIsOpen(false)}
                className="mt-auto flex items-center justify-center border border-ink px-5 py-3.5 text-xs tracking-[0.2em] transition-colors hover:bg-ink hover:text-ivory"
              >
                BOOK A FITTING
              </Link>
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}
