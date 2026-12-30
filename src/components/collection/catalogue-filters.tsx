"use client";

import { useEffect, useRef, useTransition, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { ChevronDown, Search } from "lucide-react";
import {
  FACET_KEYS,
  MAX_QUERY_LENGTH,
  SORT_LABELS,
  activeFilterCount,
  catalogueQueryString,
  catalogueUrl,
  parseCatalogueQuery,
  type CatalogueFacets,
  type CatalogueQuery,
  type FacetKey,
} from "@/lib/catalogue/query";

const TYPING_PAUSE_MS = 450;
const FACET_LABEL: Record<FacetKey, string> = { fabric: "Fabric", colour: "Colour", size: "Size" };
const LABEL = "text-[11px] tracking-[0.3em] text-ink/70";
const FIELD =
  "min-h-11 w-full rounded-none border-b border-ink/20 bg-transparent text-[13px] text-ink transition-colors focus-visible:border-ink focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-ink";

/*
 * A plain listing is a static page and a narrowed one is rendered on request,
 * so the first filter swaps this component for a new copy of itself. This
 * carries what the visitor was doing (field, caret, open panel) across.
 */
let resume: { path: string; field?: string; text?: string; open: boolean } | null = null;

/**
 * Search, filters and sort for a listing. It is an ordinary GET form: without
 * JavaScript it submits to the same addresses this component navigates to.
 */
export function CatalogueFilters({
  path,
  query,
  facets,
  summary,
  children,
}: {
  path: string;
  query: CatalogueQuery;
  facets: CatalogueFacets;
  /** e.g. "24 pieces"; announced when it changes. */
  summary: string;
  /** The results, dimmed while the next ones load. */
  children: ReactNode;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const formRef = useRef<HTMLFormElement>(null);
  const panelRef = useRef<HTMLDetailsElement>(null);
  const timer = useRef(0);
  const state = catalogueQueryString(query);
  const inUse = activeFilterCount(query);

  const apply = () => {
    window.clearTimeout(timer.current);
    timer.current = 0;
    const form = formRef.current;
    if (!form) return;
    const raw = Object.fromEntries(
      [...new FormData(form)].map(([key, value]) => [key, String(value)]),
    );
    const next = parseCatalogueQuery(raw, facets);
    // Same choices, different page: nothing to do.
    if (catalogueQueryString(next) === catalogueQueryString({ ...query, page: 1 })) return;
    const focused = document.activeElement;
    resume = {
      path,
      open: panelRef.current?.open ?? false,
      ...((focused instanceof HTMLInputElement || focused instanceof HTMLSelectElement) &&
        form.contains(focused) && { field: focused.name, text: focused.value }),
    };
    startTransition(() => router.push(catalogueUrl(path, next), { scroll: false }));
  };

  const applySoon = () => {
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(apply, TYPING_PAUSE_MS);
  };

  useEffect(() => () => window.clearTimeout(timer.current), []);

  // Fields follow the address (back button, removed chips), but never overwrite typing.
  useEffect(() => {
    const form = formRef.current;
    if (!form || timer.current) return;
    for (const key of ["q", ...FACET_KEYS, "min", "max", "sort"] as const) {
      const el = form.elements.namedItem(key);
      if (!(el instanceof HTMLInputElement || el instanceof HTMLSelectElement)) continue;
      const want = String(query[key] ?? "");
      if (el.value.trim() !== want) el.value = want;
    }
    if (resume?.path === path) {
      if (resume.open && panelRef.current) panelRef.current.open = true;
      const el = resume.field ? form.elements.namedItem(resume.field) : null;
      if (
        (el instanceof HTMLInputElement || el instanceof HTMLSelectElement) &&
        document.activeElement !== el
      ) {
        if (el instanceof HTMLInputElement && resume.text) el.value = resume.text;
        el.focus({ preventScroll: true });
      }
    }
    resume = null;
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `state` is the query, as a string
  }, [state, path]);

  const hasPrices = facets.min != null && facets.max != null && facets.min < facets.max;
  const offered = FACET_KEYS.filter((key) => facets[key].length > 0 || query[key]);

  return (
    <div>
      <form
        ref={formRef}
        action={path}
        method="get"
        role="search"
        onSubmit={(e) => {
          e.preventDefault();
          apply();
        }}
        className="border-b border-ink/10 pb-5"
      >
        <div className="grid grid-cols-[1fr_auto] items-center gap-x-6 gap-y-3 md:grid-cols-[1fr_minmax(0,22rem)_1fr]">
          <p role="status" className={`${LABEL} uppercase tabular-nums`}>
            {summary}
          </p>

          <label className="relative max-md:order-last max-md:col-span-2">
            <span className="sr-only">Search pieces</span>
            <input
              type="search"
              name="q"
              defaultValue={query.q ?? ""}
              maxLength={MAX_QUERY_LENGTH}
              placeholder="Search by name, fabric or colour"
              autoComplete="off"
              enterKeyHint="search"
              onInput={applySoon}
              className={`${FIELD} pr-9 placeholder:text-ink/65`}
            />
            <Search
              aria-hidden
              className="pointer-events-none absolute top-1/2 right-1 size-4 -translate-y-1/2 text-ink/60"
              strokeWidth={1.25}
            />
          </label>

          <Select
            name="sort"
            label="Sort pieces"
            defaultValue={query.sort}
            onChange={apply}
            className="justify-self-end"
            fieldClassName="min-h-11 cursor-pointer appearance-none bg-transparent pr-7 pl-1 text-[13px] text-ink focus-visible:outline-1 focus-visible:outline-ink"
          >
            {Object.entries(SORT_LABELS).map(([key, label]) => (
              <option key={key} value={key}>
                {label}
              </option>
            ))}
          </Select>
        </div>

        {(offered.length > 0 || hasPrices) && (
          <details ref={panelRef} className="group mt-3">
            <summary
              className={`${LABEL} inline-flex min-h-11 cursor-pointer list-none items-center gap-3 transition-colors hover:text-ink [&::-webkit-details-marker]:hidden`}
            >
              FILTER{inUse > 0 && ` (${inUse})`}
              <ChevronDown
                aria-hidden
                className="size-3.5 transition-transform duration-300 group-open:rotate-180"
                strokeWidth={1.5}
              />
            </summary>
            <div className="grid grid-cols-1 gap-x-8 gap-y-6 pt-3 pb-2 sm:grid-cols-2 lg:grid-cols-4">
              {offered.map((key) => (
                <div key={key}>
                  <p aria-hidden className={LABEL}>
                    {FACET_LABEL[key].toUpperCase()}
                  </p>
                  <Select
                    name={key}
                    label={FACET_LABEL[key]}
                    defaultValue={query[key] ?? ""}
                    onChange={apply}
                    fieldClassName={`${FIELD} cursor-pointer appearance-none pr-7`}
                  >
                    <option value="">Any</option>
                    {facets[key].map((f) => (
                      <option key={f.value} value={f.value}>
                        {f.value} ({f.count.toLocaleString("en-NG")})
                      </option>
                    ))}
                  </Select>
                </div>
              ))}
              {hasPrices && (
                <fieldset>
                  <legend className={LABEL}>PRICE (₦)</legend>
                  <div className="flex items-center gap-3">
                    {(["min", "max"] as const).map((key) => (
                      <label key={key} className="min-w-0 flex-1">
                        <span className="sr-only">
                          {key === "min" ? "Lowest price in naira" : "Highest price in naira"}
                        </span>
                        <input
                          type="text"
                          name={key}
                          inputMode="numeric"
                          autoComplete="off"
                          defaultValue={query[key] ?? ""}
                          placeholder={facets[key]!.toLocaleString("en-NG")}
                          onBlur={apply}
                          className={`${FIELD} tabular-nums placeholder:text-ink/65`}
                        />
                      </label>
                    ))}
                  </div>
                </fieldset>
              )}
            </div>
          </details>
        )}
        <noscript>
          <button
            type="submit"
            className="mt-3 min-h-11 bg-ink px-7 text-[11px] tracking-[0.24em] text-ivory"
          >
            APPLY
          </button>
        </noscript>
      </form>

      <div
        aria-busy={pending}
        className={`transition-opacity duration-300 ${pending ? "opacity-50" : ""}`}
      >
        {children}
      </div>
    </div>
  );
}

function Select({
  name,
  label,
  defaultValue,
  onChange,
  className = "",
  fieldClassName,
  children,
}: {
  name: string;
  label: string;
  defaultValue: string;
  onChange: () => void;
  className?: string;
  fieldClassName: string;
  children: ReactNode;
}) {
  return (
    <span className={`relative block ${className}`}>
      <select
        name={name}
        aria-label={label}
        defaultValue={defaultValue}
        onChange={onChange}
        className={fieldClassName}
      >
        {children}
      </select>
      <ChevronDown
        aria-hidden
        className="pointer-events-none absolute top-1/2 right-1 size-3.5 -translate-y-1/2"
        strokeWidth={1.5}
      />
    </span>
  );
}
