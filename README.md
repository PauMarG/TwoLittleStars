# Two Little Stars

**A learning-through-play platform for preschoolers (ages 3–6), built as a design-engineering case study.**

Twenty games, grouped by topic, each topic introduced by a short explainer video. Every illustration is hand-drawn by me, and every color, space and radius on screen comes from Figma variables through an automated token pipeline.

[Live app](https://twolittlestars.vercel.app) · [Storybook](https://example.com/storybook) · [Figma file](https://figma.com/) · [Case study](https://example.com/case-study)

![Gameplay demo](./docs/demo.gif)

---

## Why this project

Preschoolers can't read, play with their fingers on tablets, and give up fast when something feels unfair. Designing for them forces every decision to be explicit: audio-first instructions, large touch targets, no failure states, motion that respects reduced-motion settings.

It's also a test of systems thinking. Instead of building 20 games one by one, the platform has **8 reusable game mechanics**. Each game is just a configuration file plus illustrations.

## Stack

| Layer         | Tools                                                                      |
| ------------- | -------------------------------------------------------------------------- |
| Framework     | Next.js 16 (App Router), React 19, TypeScript (strict)                     |
| Styling       | Tailwind CSS v4, CSS custom properties generated from Figma variables      |
| Design tokens | Figma Variables → DTCG JSON → Style Dictionary → `tokens.css`              |
| Components    | shadcn/ui on Radix UI primitives, customized with the project's tokens     |
| Motion        | Motion (`motion/react`): drag, feedback, transitions, `useReducedMotion`   |
| Documentation | Storybook 10 (`@storybook/nextjs-vite`) linked to Figma frames             |
| Testing       | Vitest + Storybook interaction tests, axe accessibility checks, Playwright |
| Tooling       | pnpm workspaces, ESLint, Prettier, GitHub Actions, Cursor                  |

## Architecture

```mermaid
flowchart LR
  A[Figma Variables] --> B[DTCG JSON<br/>packages/tokens/src]
  B --> C[Style Dictionary<br/>pnpm tokens]
  C --> D[tokens.css<br/>+ Tailwind @theme]
  D --> E[packages/ui<br/>shadcn/ui + Radix + Motion]
  E --> F[packages/games<br/>8 mechanics + game configs]
  F --> G[apps/web<br/>Next.js]
  E --> V[packages/avatar<br/>profiles + builder]
  V --> G
  E -.-> S[Storybook]
  V -.-> S
  F -.-> S
```

```text
.
├─ apps/
│  └─ web/                Next.js app: /[topic]/[game]
├─ packages/
│  ├─ tokens/
│  │  ├─ src/             JSON exported from Figma (source of truth)
│  │  └─ dist/tokens.css  generated, never edited by hand
│  ├─ ui/                 base components + stories
│  ├─ avatar/             avatar parts, AvatarBuilder, profiles
│  └─ games/
│     ├─ mechanics/       MatchBoard, ListenAndTap, SortIntoBins…
│     └─ content/         one config file per topic and game
├─ .storybook/
└─ .cursor/rules          repo conventions for AI-assisted work
```

## From Figma to code

1. Design tokens live in two Figma variable collections: **Primitives** (raw palette, spacing, radii, type sizes) and **Semantic** (`surface`, `ink`, `accent`, `success`, `target-size`, topic colors), with **Light** and **High contrast** modes.
2. Variables are exported as DTCG JSON into `packages/tokens/src`.
3. `pnpm tokens` runs Style Dictionary and writes `packages/tokens/dist/tokens.css`.
4. Tailwind maps those variables in `@theme inline`, so `bg-accent` always means the Figma value.
5. CI fails if the generated CSS is out of date with the JSON.
   Changing a color in Figma reaches the app with one export and one command, with no CSS edits by hand.

## Game mechanics

| Mechanic         | Component       | Games                                                             |
| ---------------- | --------------- | ----------------------------------------------------------------- |
| Match            | `MatchBoard`    | Vowels, Numbers 1–10, 11–20, 21–30, The senses, Syllables M, P, L |
| Listen and tap   | `ListenAndTap`  | Shapes, Left and right, What's moving?                            |
| Sort             | `SortIntoBins`  | Water vs land animals, Birds vs not birds, Wild vs domestic       |
| Fill the gaps    | `FillSlots`     | Words missing vowels, Before and after                            |
| Count into a jar | `CountIntoJar`  | Marbles in jars                                                   |
| Sequence         | `SequenceStrip` | Put the story in order                                            |
| Step builder     | `StepBuilder`   | Grow a plant                                                      |
| Draw             | `DrawingCanvas` | Drawing prompts                                                   |

A game is configuration, not code:

```ts
export const vowels: GameConfig<"match"> = {
  id: "vocales",
  topic: "letras",
  mechanic: "match",
  prompt: { audio: "/audio/vocales/consigna.mp3", alt: "Uní cada dibujo con su vocal" },
  pairs: [
    {
      left: { kind: "letter", value: "A" },
      right: { kind: "image", src: "/img/abeja.svg", alt: "Abeja" },
    },
    // …
  ],
};
```

## Player profiles and avatars

Each child picks who's playing from a home screen of big avatars, then builds their own character. Up to 4 profiles per device, each with its own progress and stars.

| Category    | Options                                                                                                       |
| ----------- | ------------------------------------------------------------------------------------------------------------- |
| Skin tone   | 8 tones, from the `avatar/skin` Figma variable collection                                                     |
| Hairstyle   | 10 styles (short, long, curly, afro, braids, pigtails, bun, bangs, buzz cut, no hair), none labeled by gender |
| Hair color  | 5 natural colors + 3 fantasy colors                                                                           |
| Eyes        | 4 shapes, 6 colors                                                                                            |
| Expression  | Happy, surprised, thinking, celebrating (reused as in-game feedback)                                          |
| Outfit      | T-shirt in 6 topic colors                                                                                     |
| Accessories | Glasses, hearing aids, hat, headband, bow                                                                     |

How it's built:

- **Layered SVG:** back hair, face, eyes, mouth, front hair, outfit and accessories are separate components.
- **Color through CSS variables:** parts are filled with `var(--avatar-skin)`, `var(--avatar-hair)` and `var(--avatar-eyes)`, so 10 hairstyles cover 80 hair combinations without redrawing.
- **Typed model:** `AvatarConfig` stores part ids plus a `schemaVersion`, and is validated when read from `localStorage`.
- **Components:** `AvatarRenderer` (pure config → SVG), `AvatarBuilder` (step-by-step with Radix Tabs and Motion transitions), `ProfilePicker`, `ProfileCard`, all in `packages/avatar`.
- **Grown-up actions:** typing a name and deleting a profile sit behind the parent gate.

## Accessibility and child-centered UX

- **No reading required:** every instruction is spoken, with a replay button always visible.
- **Big targets:** 64 px minimum touch targets, 16 px apart, defined as a token.
- **Touch and mouse alike:** Pointer Events across all mechanics, plus a keyboard alternative to dragging.
- **No punishment:** a wrong answer bounces back gently. No lives, no timers.
- **More than color:** correct answers are signaled with shape, sound and motion.
- **Reduced motion:** celebrations and bounces turn off with `prefers-reduced-motion`.
- **Parent gate:** settings sit behind a 3-second press-and-hold.

## Privacy

Profiles are local: no email, no password, no server. Avatars and progress are stored only in the browser (`localStorage`), with no cookies and no tracking analytics, so no personal data about children is collected or sent anywhere.

## Getting started

Requirements: Node.js 20.19+ and pnpm.

```bash
pnpm install
pnpm dev          # app at http://localhost:3000
pnpm storybook    # Storybook at http://localhost:6006
```

| Script           | What it does                                  |
| ---------------- | --------------------------------------------- |
| `pnpm dev`       | Runs the Next.js app                          |
| `pnpm build`     | Builds all packages and the app               |
| `pnpm tokens`    | Regenerates `tokens.css` from the Figma JSON  |
| `pnpm storybook` | Runs Storybook                                |
| `pnpm test`      | Unit and Storybook interaction tests (Vitest) |
| `pnpm test:e2e`  | End-to-end flow (Playwright)                  |
| `pnpm lint`      | ESLint and type checks                        |

## Roadmap

- [ ] Repo, monorepo and CI setup
- [ ] Figma foundations and token pipeline
- [ ] Component library documented in Storybook
- [ ] MVP: Match, Listen and tap, Sort with one real game each
- [ ] Remaining mechanics and the full 20-game catalog
- [ ] Player profiles and avatar builder
- [ ] Topic videos and recorded audio
- [ ] Accessibility and end-to-end testing pass

## How I used AI

I used Cursor with project rules in `.cursor/rules` for scaffolding, refactors and test writing. Design decisions, the token architecture, the game mechanics and all illustrations are my own work. The case study covers where AI helped and where it didn't.

## License

Code: MIT. Illustrations, audio and video: © Paula, all rights reserved. They may not be reused without permission.
Designed, illustrated and built by **Paula Andrea Martinez Giraudo** · Design Engineer, Berlin
