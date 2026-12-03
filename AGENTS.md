# TwoLittleStars — agent guide

Learning-through-play platform for preschoolers (ages 3–6). Portfolio project for a Design Engineer role: the code is read by reviewers, so clarity beats cleverness.

## Repo layout

- `apps/web` — Next.js 16 app (App Router, `src/` dir). Next-specific rules live in `apps/web/AGENTS.md`; read them before touching the app.
- `packages/tokens` — design tokens exported from Figma; `dist/` is generated, never edit it by hand.
- `packages/ui` — base components (shadcn/ui on Radix) + Storybook stories.
- `packages/avatar` — avatar parts, `AvatarRenderer`, `AvatarBuilder`, profiles.
- `packages/games` — game mechanics (`mechanics/`) and game configs (`content/`).

Packages that don't exist yet will be created in later phases. Don't create them unless asked.

## Commands (run from the repo root)

- `pnpm dev` — run the app
- `pnpm lint`, `pnpm typecheck`, `pnpm format:check` — must all pass before a commit
- `pnpm format` — format with Prettier

Use pnpm only. Never npm or yarn. Don't add dependencies without saying why and checking they're maintained.

## Conventions

- TypeScript strict, including `noUncheckedIndexedAccess`. No `any`; prefer `unknown` plus narrowing.
- Components: PascalCase files, named exports, props typed as `ComponentNameProps`.
- Styling: Tailwind classes that map to design tokens. Never hard-code hex colors, pixel spacing or font sizes.
- Every new component in `packages/*` ships with a Storybook story.
- Games are configuration: a new game is a config file in `packages/games/content`, not new component code.
- Commits: Conventional Commits (`feat:`, `fix:`, `chore:`, `docs:`, `refactor:`, `test:`).

## Product rules (users are 3–6 years old)

- Every instruction has audio; never rely on the child reading.
- Touch targets ≥ 64 px. Support pointer, touch and keyboard.
- No punishment: no lives, no timers, gentle retry on mistakes.
- Respect `prefers-reduced-motion` (use Motion's `useReducedMotion`).
- Privacy: no accounts, no cookies, no tracking. Profiles and progress live in `localStorage` only.
