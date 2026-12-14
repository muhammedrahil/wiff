import Link from "next/link";

export default function SiteNotFound() {
  return (
    <section className="mx-auto flex min-h-[70vh] w-full max-w-3xl flex-col items-center justify-center gap-5 px-6 text-center">
      <span className="inline-flex items-center rounded-full bg-[#c5ffbc] px-3 py-1 text-xs font-semibold tracking-[0.14em] text-[#393be7] uppercase">
        Whiff • 404
      </span>
      <h1 className="text-3xl font-semibold text-ink sm:text-4xl">This page could not be found</h1>
      <p className="max-w-xl text-sm text-muted sm:text-base">
        The page you requested is not available.
      </p>
      <div className="mt-1 flex flex-wrap items-center justify-center gap-3">
        <Link
          href="/customize"
          className="rounded-xl bg-[#393be7] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#2c2ec4]"
        >
          Customize yours
        </Link>
        <Link
          href="/"
          className="rounded-xl border border-outline px-5 py-2.5 text-sm font-semibold text-ink"
        >
          Back home
        </Link>
      </div>
    </section>
  );
}
