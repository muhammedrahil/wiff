import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-[70vh] w-full max-w-2xl flex-col items-center justify-center gap-4 px-6 text-center">
      <p className="text-xs font-semibold tracking-[0.16em] text-muted uppercase dark:text-muted">
        Error 404
      </p>
      <h1 className="text-3xl font-semibold text-ink dark:text-ink">
        Page not found
      </h1>
      <p className="text-sm text-muted dark:text-muted">
        The page you&apos;re looking for doesn&apos;t exist or may have moved.
      </p>
      <div className="mt-2 flex flex-wrap items-center justify-center gap-3">
        <Link
          href="/"
          className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white dark:bg-surface dark:text-ink"
        >
          Go home
        </Link>
        <Link
          href="/products"
          className="rounded-lg border border-outline px-4 py-2 text-sm font-medium text-slate-700 dark:border-outline dark:text-slate-200"
        >
          Browse products
        </Link>
      </div>
    </main>
  );
}

