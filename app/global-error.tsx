"use client";

export default function GlobalError({ retry }: { error: unknown; retry: () => void }) {
  return <html lang="en"><body>
    <main style={{ maxWidth: 640, margin: "80px auto", padding: 24, fontFamily: "sans-serif" }}>
      <h1>We couldn&apos;t load the store</h1>
      <p>Please try again. Your payment status can be checked in your account once the store is available.</p>
      <button onClick={retry}>Try again</button>
    </main>
  </body></html>;
}
