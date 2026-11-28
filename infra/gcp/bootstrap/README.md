# GCP Bootstrap Module (`infra/gcp/bootstrap/`)

One-time manual OpenTofu configuration for Google Cloud Platform prerequisites (mirrors `infra/aws/bootstrap/`).

## Planned Resources
- **Remote State Bucket:** GCS bucket `cltdatabro-tofu-state-gcp-<project_id>` with uniform bucket-level access and object versioning enabled.
- **OIDC Federation (Workload Identity Federation):**
  - Workload Identity Pool & OIDC Provider for `https://token.actions.githubusercontent.com` scoped to `ksaraboji/cltdatabro`.
  - Split Service Accounts:
    - `cltdatabro-tofu-dev` / `cltdatabro-tofu-prod` (allows `pull_request` + `environment:{dev,prod}` claims for PR plans and merge applies).
    - `cltdatabro-deploy-dev` / `cltdatabro-deploy-prod` (scoped to `environment:{dev,prod}` for runtime deployments).

## Conventions
- Never store static JSON service-account keys (`service-account*.json` is gitignored).
- Apply `bootstrap/` manually once per GCP project; never manage it from CI/CD.
