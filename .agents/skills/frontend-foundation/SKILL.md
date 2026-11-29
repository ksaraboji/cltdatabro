---

name: frontend-foundation
description: Scaffolds and updates Next.js 16 App Router pages, React 19 components, Tailwind CSS v4 OKLCH themes, shadcn/ui primitives, Motion animations, and Biome configs for static S3 export on feature/* branches, verifying locally on macOS before pushing or deploying. Use whenever building or editing frontend code.
---

# Frontend Foundation Instructions

1. **Branch & Environment Discipline:**
   - Work exclusively on `feature/*` branches (branched from `develop`). Never commit or push directly to `develop` or `main`.
   - Store local environment variables in `.env.local` (gitignored) and parameterize all client-side and future multi-cloud backend API endpoints via `NEXT_PUBLIC_*` environment variables (documented in `.env.example`).

2. **Next.js 16 Static Export (`next.config.ts`):**
   - Enforce `output: "export"`, `images: { unoptimized: true }`, and `reactCompiler: true` (with `babel-plugin-react-compiler` in `devDependencies`).
   - Export `generateStaticParams()` on every dynamic route segment (`[slug]`).
   - Never introduce server-runtime APIs (`cookies()`, `headers()`, dynamic SSR without static params, or Next.js Route Handlers).

3. **Tailwind CSS v4 & OKLCH (`app/globals.css`):**
   - Configure styling via `@import "tailwindcss";`, `@import "tw-animate-css";`, and `@theme inline { ... }` mapping semantic tokens (`--color-background`, `--color-foreground`, `--color-primary`, etc.) to `oklch(...)` CSS variables.
   - Do not create legacy `tailwind.config.js` or `tailwind.config.ts` files.

4. **React 19, TypeScript & `shadcn/ui`:**
   - Enforce strict TypeScript (`"strict": true` in `tsconfig.json`).
   - Pass `ref` directly as a standard component prop; never wrap new components in `React.forwardRef`.
   - Build accessible, composable UI primitives using `shadcn/ui` + Radix UI and preserve `data-slot` attributes.

5. **Motion, Tooltips & Lucide Icons:**
   - Import `motion` from `"motion/react"` in Client Components (`"use client"`) or `import * as motion from "motion/react-client"` for lightweight static wrapper elements. Never import from legacy `"framer-motion"`.
   - **Subtle Animations:** Add tasteful, cohesive `motion/react` animations wherever applicable (spring entrances, `whileInView` with `viewport={{ once: true, amount: 0.2 }}`, subtle `whileHover` lifts on cards, and `layoutId` tab indicators)—keep motion purposeful and never noisy.
   - **Tooltips & Accessibility:** Add descriptive `title` tooltips (alongside `aria-label` for icon-only controls) on all interactive buttons, social links, runtime/status badges, navigation links, and CTAs.
   - Import individual icons directly from `"lucide-react"` (note: brand icons like GitHub/LinkedIn are not in `lucide-react` v1+; keep custom SVGs in `components/social-icons.tsx` and config in `data/site.ts`).

6. **Voice, Tone & Mobile-First Responsive Design:**
   - **Tone & Copy (`cltdatabro` voice):** Keep copy casual, witty, authentic, and grown-up—never stiff/corporate, never generic/bland, and never kiddish (e.g., avoid phrases like "data toys"). Match the site's voice (*"Data Engineer by Day · AI Tinkerer by Night"*, *"The Toolbox"*, *"Receipts & Rabbit Holes"*, *"© 2026 cltdatabro. Powered by coffee & commits."*), spotlighting spec-driven AI skills (no vibe coding), privacy-first browser-only defaults (loudly flagging server-backed tools), and serverless multi-cloud backends, paired with intentional Lucide icons.
   - **Extensible Registries (`data/`):** Keep tools (`data/tools.ts`), certifications (`data/certifications.ts`), learning logs (`data/learning.ts`), and site/social links (`data/site.ts`) in typed registries rather than hardcoding them inside JSX.
   - **Mobile-First Layout:** Design mobile-first and verify responsive behavior across mobile, tablet, and desktop breakpoints.

7. **Biome v2.6+ (`biome.json`):**
   - Use `@biomejs/biome` (v2.6+) as the single linter and formatter with Tailwind CSS v4 directive parsing (`css.parser.tailwindDirectives: true`) and `useTailwindSortedClasses`, excluding `!out`, `!.next`, `!node_modules`, `!infra`, and `!.agents` so upstream skill docs are not churned.

8. **Local Mac Verification Gate (Mandatory Before `git push` or Cloud Deploy):**
   - Run static checks and compile the static export:

     ```bash
     npx biome check --write .
     npx tsc --noEmit
     npm run build
     ```
   - Verify `out/index.html` exists and serve the exported static directory locally to mirror S3/CloudFront clean-URL routing (avoid `next start`, which does not support `output: "export"`):

     ```bash
     npx serve@latest out -l 3000
     ```
   - Confirm routes, styles, and Motion animations render cleanly at `http://localhost:3000` (and stop the local preview server), update `README.md` and `docs/` with extensive technical details (and regenerate + embed PNGs via `python3 docs/scripts/render_diagrams.py` if any Mermaid diagrams were added or updated), and then **STOP and ask for explicit human approval** before running `git push origin feature/*` or opening a PR to `develop`.
