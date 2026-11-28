# Azure Services Module (`infra/azure/services/`)

CI/CD-managed OpenTofu module for Azure backend APIs/services (mirrors `infra/aws/site/`).

## Remote State & Environment Isolation
- **Backend:** `azurerm` backend configured via `-backend-config=envs/<env>.hcl` (with `use_oidc = true`):
  - `envs/dev.hcl`: `key = "azure/dev/services.tfstate"`
  - `envs/prod.hcl`: `key = "azure/prod/services.tfstate"`
- **Variables:**
  - `envs/dev.tfvars` (`environment = "dev"`)
  - `envs/prod.tfvars` (`environment = "prod"`)

## Local & CI/CD Conventions
- **Strict `dev` vs. `prod` Resource Isolation:** Provision completely separate Azure resources per environment (e.g., `rg-cltdatabro-dev` vs. `rg-cltdatabro-prod` Resource Groups, separate Container Apps/Functions, storage, Key Vaults, and managed identities). Never share runtime resources between `dev` and `prod`.
- Local `tofu plan` must always target `dev` (`-backend-config=envs/dev.hcl -var-file=envs/dev.tfvars`).
- Never run `tofu apply` locally against CI/CD-managed or `prod` state.
- Future CI/CD workflow: `.github/workflows/infra-azure.yml` scoped to `paths: ["infra/azure/services/**"]` with `concurrency: tofu-azure-${{ ... }}`.
- Expose deployed API URLs to the Next.js static frontend via `NEXT_PUBLIC_*` environment variables at build time.
