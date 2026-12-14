# Whiff

Marketing site for Whiff custom photo air fresheners.

| Route        | What it is                                | Code                                            |
| ------------ | ----------------------------------------- | ----------------------------------------------- |
| `/`          | Landing page                              | `components/storefront/whiff/WhiffLanding.tsx`  |
| `/customize` | Photo customizer (upload, preview, packs) | `components/storefront/whiff/CustomizePage.tsx` |

Text, links and review content live in `components/storefront/whiff/content.ts`. Images are in
`assets/landing` and `assets/customize`. The shared header and footer are `components/SiteHeader.tsx`
and `components/Footer.tsx`.
 
## Stack

Next.js 16, React 19, TypeScript, Tailwind 4. Drizzle/PostgreSQL (Neon) and ImageKit are configured,
sharing the database and ImageKit account with the original Wiff store. Neither page reads the
database yet.

## Development

```bash
npm install
npm run env:check   # confirms .env.local has every documented key
npm run dev         # http://localhost:3000
```

```bash
npm run build
npm run lint
```

`.env.local` is private and gitignored. `npm run env:sync` regenerates the placeholder-only
`.env.example` from `scripts/environment-catalog.cjs`.

## Database

The schema is in `lib/db/schema.ts` and migrations are in `drizzle/`. `npm run db:migrate` previews
by default and needs an explicitly verified target. `npm run db:push` deliberately refuses. The
database is shared with the original store, so do not drop tables without confirming first.
