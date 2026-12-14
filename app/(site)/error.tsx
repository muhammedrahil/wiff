"use client";

import { useEffect, useState } from "react";

const logger = {
  error: (scope: string, message: string, details: Record<string, unknown>) =>
    console.error(`[${scope}] ${message}`, details),
};

export default function SiteError({
  error,
  retry,
}: {
  error: Error & { digest?: string };
  retry: () => void;
}) {
  const [isRetrying, setIsRetrying] = useState(false);
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    logger.error("SiteError", "Page rendering failed", {
      errorMessage: error?.message,
      errorDigest: error?.digest,
      retryCount,
    });
  }, [error, retryCount]);

  const handleRetry = async () => {
    setIsRetrying(true);
    setRetryCount((prev) => prev + 1);

    // Small delay before resetting to allow any cleanup
    await new Promise((resolve) => setTimeout(resolve, 300));

    try {
      retry();
    } catch (err) {
      logger.error("SiteError", "Reset failed", {
        error: err instanceof Error ? err.message : String(err),
      });
      setIsRetrying(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-[50vh] max-w-2xl flex-col items-center justify-center gap-6 px-6 text-center">
      <div className="space-y-2">
        <h2 className="text-2xl font-semibold text-ink dark:text-ink">
          We couldn&apos;t load this page
        </h2>
        <p className="text-sm text-muted dark:text-muted">
          Something went wrong on our end. Please try refreshing.
        </p>
      </div>

      {error?.message && (
        <div className="rounded-lg bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/20 p-3 text-xs text-red-700 dark:text-red-400 max-w-md">
          <p className="font-medium mb-1">Error:</p>
          <p className="wrap-break-word font-mono">{error.message}</p>
        </div>
      )}

      <div className="flex flex-col sm:flex-row gap-3">
        <button
          onClick={handleRetry}
          disabled={isRetrying}
          className="rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium px-6 py-3 transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        >
          {isRetrying ? (
            <>
              <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                />
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                />
              </svg>
              Retrying...
            </>
          ) : (
            <>
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                />
              </svg>
              Try again
            </>
          )}
        </button>
        <button
          onClick={() => (window.location.href = "/")}
          className="rounded-lg border border-outline dark:border-outline text-slate-700 dark:text-muted text-sm font-medium px-6 py-3 hover:bg-muted-surface dark:hover:bg-slate-800 transition"
        >
          Go home
        </button>
      </div>

      {retryCount > 2 && (
        <p className="text-xs text-muted dark:text-muted">
          Still having trouble? Try refreshing your browser or clearing cache.
        </p>
      )}
    </div>
  );
}
