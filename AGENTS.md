# Project Architecture & Guardrails (databro.dev)

## Stack
- **Frontend:** Next.js 16 (App Router, `output: 'export'`, `reactCompiler: true`), React 19, TypeScript (strict).
- **UI & Motion:** Tailwind CSS v4 (`@theme inline` with OKLCH color tokens), `shadcn/ui` (React 19 / no `forwardRef`), `motion` (`import { motion } from "motion/react"`), `lucide-react`.
- **Quality:** Biome (`biome check .`) and `tsc --noEmit`.
- **Infra & CI/CD:** OpenTofu (`infra/aws`) + GitHub Actions with AWS OIDC (`id-token: write`).

## Non-Negotiable Rules
1. Frontend must compile cleanly into a static `out/` directory with zero server-runtime APIs (`cookies()`, `headers()`, dynamic SSR without `generateStaticParams`).
2. Never import from `framer-motion`; always import from `motion/react` or `motion/react-client`.
3. Use `tofu fmt -check`, `tofu validate`, `tflint`, and `trivy config .` on all `.tf` changes.
4. Never store long-lived AWS keys; authenticate GitHub Actions exclusively via OIDC.
5. **Local-First Verification:** Always build and verify frontend changes locally on macOS (`npm run build` + serving `out/` on `localhost:3000`) and get user sign-off before committing/pushing to `develop` or provisioning AWS resources.
6. **Mandatory Human Approval Before Push or AWS Deploy:**
   - Never run `git push`, `aws s3 sync`, `aws cloudfront create-invalidation`, `gh pr merge`, or `gh workflow run` autonomously.
   - After local Mac verification succeeds (`npm run build` + local static preview at `http://localhost:3000`), stop and ask the user for explicit approval before pushing to GitHub or deploying to AWS.
