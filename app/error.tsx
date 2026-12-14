"use client";

export default function GlobalError({
  retry,
}: {
  error: Error & { digest?: string };
  retry: () => void;
}) {
  return (
    <main className="mx-auto flex min-h-screen max-w-xl flex-col items-center justify-center gap-4 px-6 text-center">
      <h1 className="text-2xl font-semibold">Something went wrong</h1>
      <p className="text-sm text-muted dark:text-muted">
        We couldn&apos;t load this page. Please try again.
      </p>
      <button
        onClick={retry}
        className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white dark:bg-surface dark:text-ink"
      >
        Retry
      </button>
    </main>
  );
}
