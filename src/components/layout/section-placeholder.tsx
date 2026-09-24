const TONE_CLASSES = {
  ivory: "bg-ivory text-ink",
  light: "bg-white text-ink",
  dark: "bg-brown text-ivory",
} as const;

interface SectionPlaceholderProps {
  id?: string;
  eyebrow?: string;
  title: string;
  note: string;
  tone?: keyof typeof TONE_CLASSES;
}

/**
 * Honest, unstyled stand-in for a section that needs real content, imagery,
 * or a build pass we haven't reached yet — not a finished design. Keeps the
 * page's full flow navigable while flagging exactly what's pending and why,
 * instead of shipping fake lorem-ipsum polish that reads as done.
 */
export function SectionPlaceholder({
  id,
  eyebrow,
  title,
  note,
  tone = "ivory",
}: SectionPlaceholderProps) {
  return (
    <section
      id={id}
      className={`border-y border-current/10 px-6 py-24 sm:py-32 md:px-10 ${TONE_CLASSES[tone]}`}
    >
      <div className="mx-auto max-w-2xl text-center">
        {eyebrow ? (
          <p className="mb-4 text-xs tracking-[0.3em] opacity-60">
            {eyebrow}
          </p>
        ) : null}
        <h2 className="font-display text-3xl leading-tight sm:text-4xl md:text-5xl">
          {title}
        </h2>
        <p className="mt-6 text-sm opacity-60">{note}</p>
      </div>
    </section>
  );
}
