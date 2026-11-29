# cltdatabro (`ksaraboji/cltdatabro`)

Technical portfolio and multi-cloud engineering showcase built with a **Next.js 16 static export**, **React 19**, **Tailwind CSS v4 (OKLCH)**, **OpenTofu**, and **OIDC-authenticated GitHub Actions** across `dev.cltdatabro.com` (`dev`) and `cltdatabro.com` (`prod`).

> [!NOTE]
> This repository is designed for extensibility: portfolio case studies, interactive architecture demos, and multi-cloud backend APIs (`infra/aws/`, `infra/gcp/`, `infra/azure/`) plug into the same environment-isolated CI/CD pipeline without modifying core guardrails.

---

## Architecture Overview

### 1. AWS Static Edge, OAC & OIDC Architecture

![AWS Static Edge and OIDC Hosting Architecture](./docs/diagrams/aws-architecture.png)

<!-- diagram: aws-architecture -->
<details>
<summary>Mermaid Source</summary>

```mermaid
flowchart LR
  User["Visitor Browser"] -->|"HTTPS (DNS Alias)"| R53["Route 53 (cltdatabro.com)"]
  R53 -->|"dev.cltdatabro.com / cltdatabro.com"| CF["CloudFront Distribution + ACM (us-east-1)"]
  CF -->|"Viewer-Request Function"| FN["Clean URL Rewrite & www Apex Redirect"]
  CF -->|"SigV4 OAC (Private Bucket)"| S3["Private S3 Origin (cltdatabro-site-env)"]

  GHA["GitHub Actions (OIDC)"] -->|"AssumeRoleWithWebIdentity"| IAM_TOFU["IAM: cltdatabro-tofu-{dev,prod}"]
  GHA -->|"AssumeRoleWithWebIdentity"| IAM_DEPLOY["IAM: cltdatabro-deploy-{dev,prod}"]
  IAM_TOFU -->|"Remote State"| STATE["S3 State Bucket (aws/{dev,prod}/site.tfstate)"]
  IAM_DEPLOY -->|"Two-Pass Sync + Invalidation"| S3
  IAM_DEPLOY -->|"CreateInvalidation /*"| CF
```

</details>

#### Key Infrastructure Design Decisions

- **Two-Module Split (`bootstrap/` vs. `site/`):**
  - `infra/aws/bootstrap/` is applied manually once per AWS account to create the versioned, encrypted S3 remote state bucket (`cltdatabro-tofu-state-<account_id>`), the Route 53 Hosted Zone (`cltdatabro.com`) with Hostinger email DNS records (`MX`, `SPF`, `DKIM`, `DMARC` in `route53_email.tf`), the GitHub Actions OIDC Identity Provider (`token.actions.githubusercontent.com`), and four environment-scoped IAM roles.
  - `infra/aws/site/` is CI/CD-managed per environment (`dev` and `prod`) using remote S3 state keys `aws/dev/site.tfstate` and `aws/prod/site.tfstate`.
- **Strict `dev` vs. `prod` Resource Isolation:**
  - Every runtime resource is distinct per environment (`cltdatabro-site-dev-<account_id>` vs. `cltdatabro-site-prod-<account_id>`, separate CloudFront distributions, OACs, CloudFront Functions, Response Headers Policies, ACM certificates, and Route 53 Alias records). Runtime resources are never shared between `dev` and `prod`.
- **Private S3 + CloudFront Origin Access Control (OAC):**
  - Both origin buckets enforce `aws_s3_bucket_public_access_block` (all four flags `true`) and SSE-S3 (`AES256`) encryption.
  - Bucket policies allow `s3:GetObject` exclusively from `cloudfront.amazonaws.com` conditioned on `AWS:SourceArn` matching the environment's CloudFront distribution ARN.
- **Edge Routing & Security Headers (`cloudfront-js-2.0`):**
  - A `viewer-request` CloudFront Function rewrites extensionless paths and trailing slashes to `index.html` (e.g., `/projects` -> `/projects/index.html`) so Next.js App Router static exports resolve cleanly without S3 `403`/`404` errors.
  - In `prod`, `www.cltdatabro.com` issues a `301 Moved Permanently` redirect to `https://cltdatabro.com`.
  - In `dev`, the CloudFront Response Headers Policy injects `X-Robots-Tag: noindex, nofollow` to prevent search engine indexing of staging, alongside HSTS (`max-age=31536000; includeSubDomains; preload`), `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, and `Referrer-Policy: strict-origin-when-cross-origin`.
- **TLS & DNS:**
  - `aws_acm_certificate` resources are provisioned explicitly in `us-east-1` (`provider = aws.us_east_1`) with automated Route 53 DNS validation and `TLSv1.2_2021` minimum protocol version.

---

### 2. CI/CD Promotion & Verification Pipeline

![CI/CD Promotion and Verification Pipeline](./docs/diagrams/cicd-pipeline.png)

<!-- diagram: cicd-pipeline -->
<details>
<summary>Mermaid Source</summary>

```mermaid
flowchart TD
  MAC["Local MacBook (out/ verified at localhost:3000 + Human Sign-Off)"] -->|"git push origin feature/*"| FEAT["Branch: feature/*"]
  FEAT -->|"PR: feature/* -> develop"| PR_DEV["CI Gate: tofu plan (dev) + Frontend Build Check"]
  PR_DEV -->|"Merge to develop"| DEV["Branch: develop -> tofu apply (dev) + Deploy dev.cltdatabro.com"]
  DEV -->|"PR: develop -> main"| PR_PROD["CI Gate: tofu plan (prod) + Frontend Build Check"]
  PR_PROD -->|"Merge to main"| PROD["Branch: main -> tofu apply (prod) + Deploy cltdatabro.com"]
```

</details>

#### OIDC Trust & Least-Privilege IAM Roles

| IAM Role                 | GitHub OIDC `sub` Claims           | Permissions Scope                                                           |
| :----------------------- | :--------------------------------- | :-------------------------------------------------------------------------- |
| `cltdatabro-tofu-dev`    | `environment:dev`, `pull_request`  | `aws/dev/*` state + `dev` S3 bucket + CloudFront/ACM/Route 53               |
| `cltdatabro-tofu-prod`   | `environment:prod`, `pull_request` | `aws/prod/*` state + `prod` S3 bucket + CloudFront/ACM/Route 53             |
| `cltdatabro-deploy-dev`  | `environment:dev`                  | `cltdatabro-site-dev-<acct>` object sync + `cloudfront:CreateInvalidation`  |
| `cltdatabro-deploy-prod` | `environment:prod`                 | `cltdatabro-site-prod-<acct>` object sync + `cloudfront:CreateInvalidation` |

---

## Tech Stack

### Frontend & Quality

| Layer                    | Technology                                                 | Configuration & Role                                                                                                                       |
| :----------------------- | :--------------------------------------------------------- | :----------------------------------------------------------------------------------------------------------------------------------------- |
| **Framework**            | Next.js 16 (App Router)                                    | `output: "export"`, `images: { unoptimized: true }` in `next.config.ts` emitting static HTML/CSS/JS into `out/` (zero server-runtime APIs) |
| **UI Runtime**           | React 19 + `babel-plugin-react-compiler`                   | `reactCompiler: true` for automatic memoization; passes `ref` directly as a prop (no `React.forwardRef`)                                   |
| **Language**             | TypeScript (Strict)                                        | Enforced via `npx tsc --noEmit` locally and in CI PR gates                                                                                 |
| **Styling & Tokens**     | Tailwind CSS v4 (`@tailwindcss/postcss`, `tw-animate-css`) | CSS-first config in `app/globals.css` (`@import "tailwindcss";`, `@theme inline` with OKLCH tokens; no `tailwind.config.*`)                |
| **UI Primitives**        | `shadcn/ui` + Radix UI                                     | Accessible, composable primitives preserving `data-slot` attributes                                                                        |
| **Animation & Icons**    | Motion (`motion/react`) + Lucide (`lucide-react`)          | Smooth layout/scroll animations (never `framer-motion`) and tree-shaken SVG icons                                                          |
| **Linting & Formatting** | Biome (`@biomejs/biome` v2.6+)                             | Single Rust-based linter/formatter (`biome.json`) with Tailwind v4 class sorting (`tailwind.stylesheet`)                                   |
| **Local Static Preview** | `serve` (`npx serve@latest out -l 3000`)                   | Mirrors CloudFront/S3 clean-URL static serving on macOS                                                                                    |

### Infrastructure & CI/CD

| Layer               | Technology                                              | Configuration & Role                                                                                                     |
| :------------------ | :------------------------------------------------------ | :----------------------------------------------------------------------------------------------------------------------- |
| **IaC**             | OpenTofu (`>= 1.8.0`)                                   | Multi-cloud layout under `infra/{aws,gcp,azure}/` with `bootstrap/` vs. `site/` (or `services/`) separation              |
| **Security & Lint** | `tofu fmt`, `tofu validate`, `tflint`, `trivy config .` | Enforced on all `.tf` changes before PRs and in CI                                                                       |
| **Authentication**  | GitHub Actions OIDC (`id-token: write`)                 | Zero static cloud keys; environment-scoped IAM roles (`dev` / `prod`)                                                    |
| **CI/CD**           | GitHub Actions                                          | Path-filtered infra plans/applies with per-environment `concurrency`, PR build gates, and two-pass S3/CloudFront deploys |

---

## Directory Structure

```text
.
├── .agents/
│   └── skills/                     # Project agent skills (frontend, opentofu, gha, iam, s3, etc.)
├── .gemini/
│   └── antigravity-cli/
│       └── settings.json           # CLI allow / ask / deny command guardrails
├── .github/
│   └── workflows/
│       ├── deploy-frontend.yml     # PR build gate + dev/prod two-pass S3 sync & CloudFront invalidation
│       └── infra-aws.yml           # AWS OpenTofu PR plan + merge apply (dev/prod)
├── app/
│   ├── certifications/
│   │   └── page.tsx                # Chronological certifications timeline
│   ├── learning/
│   │   └── page.tsx                # Filterable continuous learning log (DataCamp, O'Reilly, books)
│   ├── tools/
│   │   └── page.tsx                # Full Browser-Only vs. Cloud-Backed tool catalog
│   ├── globals.css                 # Tailwind CSS v4 (@theme inline OKLCH dark/light tokens + dot-grid)
│   ├── layout.tsx                  # Root layout, fonts, theme init, Navbar & Footer
│   └── page.tsx                    # Mobile-first Home Hub (Hero, Tools Showcase, Creds & Learning teaser)
├── components/
│   ├── ui/                         # React 19 shadcn/ui primitives (button, badge, card, tabs)
│   ├── creds-learning-teaser.tsx   # Compact Bento teaser on Home linking to /certifications & /learning
│   ├── footer.tsx                  # Casual portfolio footer
│   ├── hero-section.tsx            # Mobile-first Hero with Motion spring entrance
│   ├── navbar.tsx                  # Responsive sticky header with mobile drawer & theme toggle
│   ├── theme-toggle.tsx            # Dark/Light mode switcher
│   ├── tool-card.tsx               # Shared RuntimeBanner + ToolCard (Browser-Only vs. Cloud-Backed)
│   └── tools-showcase.tsx          # Interactive tabbed Tools Showcase with layoutId animations
├── data/
│   ├── certifications.ts           # Typed certification entries for timeline & Home teaser
│   ├── learning.ts                 # Typed continuous learning entries (DataCamp, O'Reilly, etc.)
│   └── tools.ts                    # Typed tool registry (runtime: "browser" | "cloud", tech & cloud stack)
├── docs/
│   ├── diagrams/                   # Rendered PNG architecture & CI/CD diagrams (committed & embedded)
│   └── scripts/
│       └── render_diagrams.py      # Renders <!-- diagram: <name> --> Mermaid blocks to PNGs
├── infra/
│   ├── aws/
│   │   ├── bootstrap/              # One-time manual apply: S3 state bucket, Route 53 zone & email DNS, GitHub OIDC & IAM roles
│   │   └── site/                   # CI/CD-managed per env: private S3, CloudFront OAC, ACM (us-east-1), Route 53
│   │       └── envs/               # dev.hcl, dev.tfvars, prod.hcl, prod.tfvars
│   ├── gcp/
│   │   ├── bootstrap/              # Extension scaffold: GCS state + Workload Identity Federation
│   │   └── services/               # Extension scaffold: Cloud Run / API services (envs/{dev,prod})
│   └── azure/
│       ├── bootstrap/              # Extension scaffold: Azure Storage state + Entra OIDC
│       └── services/               # Extension scaffold: Container Apps / API services (envs/{dev,prod})
├── lib/
│   └── utils.ts                    # cn() Tailwind class merge helper
├── .env.example                    # Documented NEXT_PUBLIC_* environment variables
├── AGENTS.md                       # Root project architecture & non-negotiable guardrails
├── GEMINI.md                       # Symlink to AGENTS.md
├── README.md                       # Technical documentation (kept in sync with codebase changes)
├── biome.json                      # Biome v2.6+ linter/formatter + Tailwind v4 class sorting
├── components.json                 # shadcn/ui configuration
├── next.config.ts                  # Next.js 16 static export + reactCompiler: true
├── package.json                    # Dependencies and verification scripts
├── postcss.config.mjs              # Tailwind CSS v4 PostCSS plugin
└── tsconfig.json                   # Strict TypeScript configuration
```

---

## GitHub Actions Workflows & Environments

### Workflows

1. **`.github/workflows/infra-aws.yml`** (scoped to `infra/aws/site/**`)
   - **`pull_request` -> `develop` / `main`**: Runs `tofu fmt -check`, `tofu init`, `tofu validate`, and `tofu plan`, posting/updating the plan output as a PR comment.
   - **`push` -> `develop` / `main`**: Runs `tofu apply` against `dev` (`aws/dev/site.tfstate`) or `prod` (`aws/prod/site.tfstate`).
   - **`workflow_dispatch`**: Manual `environment` (`dev` | `prod`) and `action` (`plan` | `apply`) inputs.
   - **Concurrency**: `tofu-aws-<env>` with `cancel-in-progress: false`.

2. **`.github/workflows/deploy-frontend.yml`** (ignores `infra/**`, `.agents/**`, `**.md`)
   - **`pull_request` -> `develop` / `main`**: Runs `npm ci`, `npx biome ci .`, `npx tsc --noEmit`, and `npm run build` as a build gate.
   - **`push` -> `develop` / `main` & `workflow_dispatch`**: Builds `out/` with environment-specific `NEXT_PUBLIC_*` variables, performs a **two-pass S3 sync** (`_next/static/*` with `public,max-age=31536000,immutable`, HTML/root with `public,max-age=0,must-revalidate`), and invalidates CloudFront (`/*`).

### GitHub Environment Variables (`dev` and `prod`)

| Variable               | `dev` Value                                            | `prod` Value                                            | Used By               |
| :--------------------- | :----------------------------------------------------- | :------------------------------------------------------ | :-------------------- |
| `AWS_TOFU_ROLE_ARN`    | `arn:aws:iam::973030239074:role/cltdatabro-tofu-dev`   | `arn:aws:iam::973030239074:role/cltdatabro-tofu-prod`   | `infra-aws.yml`       |
| `TOFU_STATE_BUCKET`    | `cltdatabro-tofu-state-973030239074`                   | `cltdatabro-tofu-state-973030239074`                    | `infra-aws.yml`       |
| `AWS_DEPLOY_ROLE_ARN`  | `arn:aws:iam::973030239074:role/cltdatabro-deploy-dev` | `arn:aws:iam::973030239074:role/cltdatabro-deploy-prod` | `deploy-frontend.yml` |
| `S3_BUCKET_NAME`       | `cltdatabro-site-dev-973030239074`                     | `cltdatabro-site-prod-973030239074`                     | `deploy-frontend.yml` |
| `CLOUDFRONT_DIST_ID`   | Set from `site` output after `dev` apply               | Set from `site` output after `prod` apply               | `deploy-frontend.yml` |
| `NEXT_PUBLIC_SITE_URL` | `https://dev.cltdatabro.com`                           | `https://cltdatabro.com`                                | `deploy-frontend.yml` |
| `NEXT_PUBLIC_API_URL`  | Optional future multi-cloud API endpoint               | Optional future multi-cloud API endpoint                | `deploy-frontend.yml` |
| `AWS_REGION`           | `us-east-1`                                            | `us-east-1`                                             | Workflows             |

---

## Multi-Cloud Extension Blueprint (GCP & Azure)

Future backend APIs and services under `infra/gcp/services/` and `infra/azure/services/` follow the exact same conventions as `infra/aws/`:

- **One-time `bootstrap/`** for remote state (`gcs` / `azurerm`) and OIDC federation (GCP Workload Identity Federation / Azure Entra Federated Identity Credentials).
- **Environment-isolated `services/`** with `envs/{dev,prod}.{hcl,tfvars}` and strictly separate `dev` vs. `prod` runtime resources.
- **Cloud-scoped workflows** (`.github/workflows/infra-gcp.yml`, `.github/workflows/infra-azure.yml`) with path filters and per-cloud, per-environment `concurrency`.
- **Frontend integration** via `NEXT_PUBLIC_*` build-time variables injected in `.github/workflows/deploy-frontend.yml`.

---

## Local Verification Gates

### Frontend (macOS)

```bash
npx biome check --write .
npx tsc --noEmit
npm run build
npx serve@latest out -l 3000
```

### Infrastructure (`dev` Default)

```bash
cd infra/aws/site
tofu fmt -check -recursive
tofu init -reconfigure -backend-config=envs/dev.hcl -backend-config="bucket=cltdatabro-tofu-state-973030239074"
tofu validate
tofu plan -var-file=envs/dev.tfvars -out=tfplan
trivy config .
```

### Regenerating Architecture Diagrams

Whenever a Mermaid diagram is added or updated in `README.md` or `docs/*.md`, tag it with `<!-- diagram: <name> -->`, regenerate the PNGs, and embed `![...](./docs/diagrams/<name>.png)`:

```bash
python3 docs/scripts/render_diagrams.py
```

> [!IMPORTANT]
> Never commit or push directly to `develop` or `main`, and never run `tofu apply` locally against CI/CD-managed (`site/`) or `prod` state.

---

## Agentic Skills & Guardrails

This repository pairs project-level guardrails ([AGENTS.md](AGENTS.md) / [GEMINI.md](GEMINI.md) and [.gemini/antigravity-cli/settings.json](.gemini/antigravity-cli/settings.json)) with specialized skills under `.agents/skills/` and global Antigravity skills:

### Workspace Skills (`.agents/skills/`)

| Skill                         | Purpose                                                                                                                                                               |
| :---------------------------- | :-------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `frontend-foundation`         | Next.js 16 static export, React 19, Tailwind v4 OKLCH, `shadcn/ui`, `motion/react`, Biome v2.6+, casual/engaging copy, mobile-first design, and Mac verification gate |
| `tailwind-4-docs`             | Tailwind CSS v4 utilities, `@theme inline` configuration, and v3-to-v4 migration reference                                                                            |
| `vercel-react-best-practices` | React and Next.js bundle, rendering, and performance optimization guidelines                                                                                          |
| `vercel-composition-patterns` | Scalable React 19 component composition patterns (no `React.forwardRef`)                                                                                              |
| `opentofu-aws-static`         | Multi-cloud OpenTofu conventions (`infra/{aws,gcp,azure}/`), `dev` default, strict `dev`/`prod` isolation, and `tofu`/`tflint`/`trivy` validation                     |
| `gha-aws-deploy`              | Cloud-scoped GitHub Actions workflows, OIDC auth, PR plans, merge applies, and two-pass S3 + CloudFront invalidation                                                  |
| `iam`                         | AWS IAM roles, least-privilege policies, OIDC trust conditions, and permission troubleshooting                                                                        |
| `s3`                          | AWS S3 bucket management, OAC policies, encryption, and static asset hosting                                                                                          |
| `aws-well-architected-review` | AWS Well-Architected Framework reviews and guardrail generation                                                                                                       |

### Global, Built-In & Plugin Skills

- **Global AWS Skills (`~/.agents/skills/`):** `amazon-bedrock`, `aws-ai-ml`, `aws-amplify`, `aws-auth`, `aws-billing-and-cost-management`, `aws-compute`, `aws-containers`, `aws-database`, `aws-deployment`, `aws-iam`, `aws-investigation`, `aws-messaging-and-streaming`, `aws-networking`, `aws-observability`, `aws-sdk-js-v3-usage`, `aws-sdk-python-usage`, `aws-security`, `aws-serverless`, `aws-storage`, `launch-with-aws`, `signing-in-to-aws`.
- **Antigravity Built-in & Gemini Skills:** `agy-customizations`, `antigravity-guide`, `automation`, `migrate-agent-settings`, `migrate-workflows`, `run-workflow`, `swarm`, `gemini-api-cli`, `gemini-api-dev`, `gemini-live-api-dev`, `gemini-omni-flash-api`.

---

## Portfolio Content Roadmap

This repository is structured to expand cleanly with:

- **Portfolio Sections:** Casual, engaging, mobile-first Hero, Experience, Featured Projects, Architecture Deep-Dives, and Contact/Links in `app/` and `components/`.
- **Interactive Cloud Demos:** Parameterized via `NEXT_PUBLIC_*` endpoints backed by future `infra/aws/`, `infra/gcp/services/`, and `infra/azure/services/` modules.
