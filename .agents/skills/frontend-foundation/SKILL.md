---
name: frontend-foundation
description: Scaffolds and updates Next.js 16 App Router pages, React 19 components, Tailwind CSS v4 OKLCH themes, shadcn/ui primitives, Motion animations, and Biome configs for static S3 export on feature/develop branches, verifying locally on macOS before AWS deployment. Use whenever building or editing frontend code.
---

# Frontend Foundation Instructions

1. **Branch & Environment Discipline:**
   - Work exclusively on `feature/*` branches or `develop`. Never commit or push directly to `main`.
   - Store local environment variables in `.env.local` (gitignored) and read client-side config via `NEXT_PUBLIC_*` variables.
2. **Next.js 16 Static Export (`next.config.ts`):**
   - Enforce `output: "export"`, `images: { unoptimized: true }`, and `reactCompiler: true` (with `babel-plugin-react-compiler` in `devDependencies`).
   - Export `generateStaticParams()` on every dynamic route segment (`[slug]`).
   - Never introduce server-runtime APIs (`cookies()`, `headers()`, dynamic SSR without static params, or Next.js Route Handlers).
3. **Tailwind CSS v4 & OKLCH (`app/globals.css`):**
   - Configure styling via `@import "tailwindcss";`, `@import "tw-animate-css";`, and `@theme inline { ... }` mapping semantic tokens (`--color-background`, `--color-foreground`, `--color-primary`, etc.) to `oklch(...)` CSS variables.
   - Do not create legacy `tailwind.config.js` or `tailwind.config.ts` files.
4. **React 19 & `shadcn/ui`:**
   - Pass `ref` as a standard component prop; never wrap new components in `React.forwardRef`.
   - Preserve `data-slot` attributes on UI primitives.
5. **Motion & Lucide Icons:**
   - Import `motion` from `"motion/react"` in Client Components (`"use client"`) or `import * as motion from "motion/react-client"` for lightweight static wrapper elements. Never import from legacy `"framer-motion"`.
   - Import individual icons directly from `"lucide-react"`.
6. **Local Mac Verification Gate (Mandatory Before Push / AWS):**
   - Run static checks and compile the static export:
     ```bash
     npx biome check --write .
     npx tsc --noEmit
     npm run build
     ```
   - Verify `out/index.html` exists and serve the exported static directory locally to mirror S3/CloudFront routing (avoid `next start`, which does not support `output: "export"`):
     ```bash
     npx serve@latest out -l 3000
     ```
   - Confirm routes, styles, and Motion animations render cleanly at `http://localhost:3000` (and stop the local preview server) before committing, pushing, or proceeding to AWS provisioning/deployment.
