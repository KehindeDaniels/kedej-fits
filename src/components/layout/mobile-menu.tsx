"use client";

import { useEffect, useId, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { ShineSweep } from "@/components/ui/shine-sweep";

interface MobileMenuProps {
  links: { label: string; href: string }[];
  /** Override the trigger button's own classes (default hides it at `lg`). */
  triggerClassName?: string;
  /** Override the trigger icon's size/color classes (default "size-6"). */
  iconClassName?: string;
  iconStrokeWidth?: number;
}

const noopSubscribe = () => () => {};

/** True once hydrated on the client — never on the server, so the portal
 * (which needs a real `document.body`) waits for a real browser paint
 * rather than being forced there via setState-in-effect. */
function useMounted() {
  return useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false,
  );
}

export function MobileMenu({
  links,
  triggerClassName = "lg:hidden",
  iconClassName = "size-6",
  iconStrokeWidth = 1.5,
}: MobileMenuProps) {
  const [isOpen, setIsOpen] = useState(false);
  const mounted = useMounted();
  // The homepage has two headers, so two menus.
  const id = useId();
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!isOpen) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") return setIsOpen(false);
      if (e.key !== "Tab") return;
      // Keep Tab inside the open menu.
      const items = panelRef.current?.querySelectorAll<HTMLElement>("a, button");
      if (!items?.length) return;
      const edge = e.shiftKey ? items[0] : items[items.length - 1];
      if (document.activeElement !== edge) return;
      e.preventDefault();
      (e.shiftKey ? items[items.length - 1] : items[0]).focus();
    };
    closeRef.current?.focus();
    const trigger = triggerRef.current;
    document.addEventListener("keydown", onKeyDown);

    const { overflow } = document.body.style;
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = overflow;
      trigger?.focus({ preventScroll: true });
    };
  }, [isOpen]);

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        aria-label="Open menu"
        aria-expanded={isOpen}
        aria-controls={id}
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
            id={id}
            role="dialog"
            aria-modal="true"
            aria-label="Site menu"
            // Off screen when closed: out of the tab order and hidden from assistive tech.
            inert={!isOpen}
            className={`fixed inset-0 z-50 overflow-hidden xl:hidden ${isOpen ? "" : "pointer-events-none"}`}
          >
            {/* Pointer shortcut only; the close button and Escape do the same. */}
            <div
              aria-hidden
              onClick={() => setIsOpen(false)}
              className={`absolute inset-0 bg-ink/50 transition-opacity duration-300 ${
                isOpen ? "opacity-100" : "opacity-0"
              }`}
            />

            <div
              ref={panelRef}
              className={`absolute inset-y-0 right-0 flex w-[85%] max-w-sm flex-col bg-ivory px-6 py-5 text-ink transition-transform duration-300 ease-out sm:px-8 ${
                isOpen ? "translate-x-0 shadow-xl" : "translate-x-full"
              }`}
            >
              <div className="flex items-center justify-end">
                <button
                  ref={closeRef}
                  type="button"
                  aria-label="Close menu"
                  onClick={() => setIsOpen(false)}
                  className="-mr-2.5 flex size-11 items-center justify-center"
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
                className="group relative mt-auto flex items-center justify-center overflow-hidden border border-ink px-5 py-3.5 text-xs tracking-[0.2em] transition-colors hover:bg-ink hover:text-ivory"
              >
                <ShineSweep tone="ink" />
                <span className="relative z-10">BOOK A FITTING</span>
              </Link>
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}
