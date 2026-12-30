"use client";

import "./globals.css";

/** Last resort: the layout itself failed, so nothing here depends on data, fonts or components. */
export default function GlobalError({ retry }: { error: Error; retry: () => void }) {
  return (
    <html lang="en">
      <body className="flex min-h-svh flex-col justify-center bg-ink px-6 text-ivory sm:px-10">
        <title>Something went wrong | KAYDEJ FITS</title>
        <main>
          <h1 className="max-w-[16ch] text-4xl leading-tight">We couldn&rsquo;t load this page.</h1>
          <p className="mt-5 max-w-[44ch] text-[15px] leading-relaxed text-ivory/75">
            Something went wrong on our side. Trying again usually fixes it.
          </p>
          <button
            type="button"
            onClick={() => retry()}
            className="mt-9 min-h-13 bg-ivory px-7 text-[11px] tracking-[0.26em] text-ink"
          >
            TRY AGAIN
          </button>
        </main>
      </body>
    </html>
  );
}
