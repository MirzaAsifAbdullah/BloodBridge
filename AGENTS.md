<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

The two blocks above are rewritten by `next dev` — keep them verbatim and in place; don't strip them from diffs.

## Project

- Next.js 16.5.3 App Router app, npm only (`package-lock.json` is the lockfile; ignore the yarn/pnpm/bun options in README).
- App root is `src/app/`. The home page is `src/app/(root)/page.tsx` inside a route group — there is **no** `src/app/page.tsx`, and README's "edit `app/page.tsx`" is stale.
- Path alias: `@/*` → `./src/*` (tsconfig).
- Early stage: no tests, no CI, no `.env` files, one UI component. Not a monorepo.

## Commands

- `npm run dev` — dev server (Turbopack)
- `npm run build` — production build; also typechecks
- `npm run lint` — ESLint flat config, whole repo; scope it: `npx eslint src/app`
- Typecheck standalone: `npx tsc --noEmit` (no npm script)
- Add shadcn components: `npx shadcn add <component>`

## Toolchain quirks

- `cacheComponents: true` in `next.config.ts`: uncached dynamic data outside `<Suspense>` fails the build, and `export const dynamic` in route handlers is unsupported. Details: `node_modules/next/dist/docs/app/api-reference/config/next-config-js/cacheComponents.md`.
- React Compiler is on (`reactCompiler: true`, `babel-plugin-react-compiler`) — component code is auto-memoized.
- Tailwind CSS v4: no `tailwind.config` file. Theme lives in `src/app/globals.css` (`@theme inline`); CSS is routed through the `@tailwindcss/turbopack` loader rule in `next.config.ts` — don't add a config file or PostCSS setup.
- shadcn style is `base-nova` (`components.json`): primitives come from `@base-ui/react`, **not** Radix. `cn` is the npm `cn` package (`src/lib/utils.ts` re-exports it) — not the usual local clsx+tailwind-merge helper.
- `LayoutProps<"/">` in `src/app/layout.tsx` is a Next-generated global type from `.next/types/routes.d.ts` — don't define it yourself, and don't edit `next-env.d.ts`.
