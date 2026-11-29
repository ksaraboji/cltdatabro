# Project Architecture & Guardrails (`ksaraboji/cltdatabro`)

## Stack

- **Frontend:** Next.js 16 (App Router, `output: "export"`, `images: { unoptimized: true }`, `reactCompiler: true` with `babel-plugin-react-compiler`), React 19 (no `React.forwardRef`), TypeScript (strict).
- **UI & Motion:** Tailwind CSS v4 (`@import "tailwindcss";`, `@import "tw-animate-css";`, `@theme inline` with OKLCH color tokens in `app/globals.css`, no `tailwind.config.*`), `shadcn/ui` + Radix primitives, Motion (`import { motion } from "motion/react"` or `"motion/react-client"`), `lucide-react`.
- **Quality & Preview:** Biome v2.6+ (`npx biome check .` / `biome.json` with `tailwind.stylesheet`), `npx tsc --noEmit`, `npx serve@latest out -l 3000`.
- **Infra & CI/CD:** Multi-cloud OpenTofu (`infra/{aws,gcp,azure}/`) + GitHub Actions with OIDC (`id-token: write`, zero static cloud keys).

## Non-Negotiable Rules

1. **Feature-Branch Workflow:** All code, skills, and infrastructure changes must be developed on a `feature/*` branch (branched from `develop`), tested locally on macOS first, and promoted via `feature/* -> develop -> main` Pull Requests. Never commit or push directly to `develop` or `main`.
2. **Local Verification & Human Approval Gate:** All frontend changes must compile cleanly into a static `out/` directory with zero server-runtime APIs (`cookies()`, `headers()`, dynamic SSR without `generateStaticParams`), and must pass `npx biome check .`, `npx tsc --noEmit`, `npm run build`, and local static preview (`npx serve@latest out -l 3000`) on macOS, followed by **explicit user approval**, before running `git push` to `feature/*` or triggering any cloud deployment.
3. **Never Import `framer-motion`:** Always import from `"motion/react"` or `"motion/react-client"`.
4. **Multi-Cloud OpenTofu Segregation & `dev` Default:**
   - Organize infrastructure by cloud provider under `infra/{aws,gcp,azure}/`, separating manual one-time `bootstrap/` modules (OIDC providers, IAM roles, state bucket, DNS hosted zone) from CI/CD-managed environment modules (`site/` or `services/`).
   - **Strict `dev` vs. `prod` Resource Isolation:** Every runtime resource across AWS, GCP, and Azure must be separate and environment-scoped (`dev` vs. `prod` naming, buckets, CDNs, compute/APIs, and state keys). Never share runtime resources between `dev` and `prod`.
   - Any local `tofu plan` must target the `dev` environment (`-backend-config=envs/dev.hcl` and `-var-file=envs/dev.tfvars`).
   - Never run `tofu apply` locally against CI/CD-managed or `prod` state.
   - Run `tofu fmt -check`, `tofu validate`, `tflint`, and `trivy config .` on all `.tf` changes.
5. **No Long-Lived Cloud Keys:** Never store static AWS/GCP/Azure credentials; authenticate GitHub Actions exclusively via OIDC.
6. **Mandatory Human Approval Before Push or Cloud Deploy:**
   - Never run `git push`, `aws s3 sync`, `aws cloudfront create-invalidation`, `gh pr merge`, `gh workflow run`, or `tofu apply` autonomously.
   - Stop and ask the user for explicit approval before pushing to GitHub or deploying to any cloud environment.
7. **Documentation & Diagram Sync:**
   - Keep `README.md` and `docs/` extensive and technically detailed whenever code, infrastructure, workflows, or skills (`.agents/skills/`) change, including documenting any newly added skills in `README.md`.
   - Whenever any new Mermaid diagram is added or updated in Markdown, generate its PNG image in `docs/diagrams/` (`python3 docs/scripts/render_diagrams.py`) and embed it in the document alongside the Mermaid source.
