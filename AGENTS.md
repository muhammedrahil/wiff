<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Whiff site

- The site has two pages only: the landing page at `/` and the photo customizer at `/customize`. Their code lives in `components/storefront/whiff/`; copy and links are in `content.ts`.
- There is no admin, cart, checkout or account area. Do not reintroduce them without the owner asking.
- The database and ImageKit account are shared with the original Wiff store. Never drop or alter tables without the owner's explicit confirmation, and do not infer that a configured database is safe for destructive testing.
- When adding runtime environment keys, update `scripts/environment-catalog.cjs` and run `npm run env:sync` plus `npm run env:check`. Preserve existing `.env.local` values; never copy local values into `.env.example`.
- Never record credentials, environment-file contents or customer data in the repository.
- Use the checked-in Prettier configuration. Run `npm run format:changed` and `npm run format:check:changed` before checkpoints.

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
