# GCP Services Module (`infra/gcp/services/`)

CI/CD-managed OpenTofu module for GCP backend APIs/services (mirrors `infra/aws/site/`).

## Remote State & Environment Isolation
- **Backend:** `gcs` backend configured via `-backend-config=envs/<env>.hcl`:
  - `envs/dev.hcl`: `prefix = "gcp/dev/services"`
  - `envs/prod.hcl`: `prefix = "gcp/prod/services"`
- **Variables:**
  - `envs/dev.tfvars` (`environment = "dev"`)
  - `envs/prod.tfvars` (`environment = "prod"`)

## Local & CI/CD Conventions
- **Strict `dev` vs. `prod` Resource Isolation:** Provision completely separate GCP resources per environment (e.g., `cltdatabro-api-dev` vs. `cltdatabro-api-prod` Cloud Run services, separate Artifact Registry/GCS/Secret Manager resources, and separate runtime service accounts). Never share runtime resources between `dev` and `prod`.
- Local `tofu plan` must always target `dev` (`-backend-config=envs/dev.hcl -var-file=envs/dev.tfvars`).
- Never run `tofu apply` locally against CI/CD-managed or `prod` state.
- Future CI/CD workflow: `.github/workflows/infra-gcp.yml` scoped to `paths: ["infra/gcp/services/**"]` with `concurrency: tofu-gcp-${{ ... }}`.
- Expose deployed API URLs to the Next.js static frontend via `NEXT_PUBLIC_*` environment variables at build time.
