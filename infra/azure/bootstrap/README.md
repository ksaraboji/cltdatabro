# Azure Bootstrap Module (`infra/azure/bootstrap/`)

One-time manual OpenTofu configuration for Microsoft Azure prerequisites (mirrors `infra/aws/bootstrap/`).

## Planned Resources
- **Remote State Storage:** Azure Storage Account + Blob Container `tfstate` (`cltdatabrotofustate`) with versioning and soft-delete enabled.
- **OIDC Federation (Microsoft Entra Federated Identity Credentials):**
  - App Registrations / User-Assigned Managed Identities for `https://token.actions.githubusercontent.com` scoped to `ksaraboji/cltdatabro`:
    - `cltdatabro-tofu-dev` / `cltdatabro-tofu-prod` (allows `pull_request` + `environment:{dev,prod}` subjects for PR plans and merge applies).
    - `cltdatabro-deploy-dev` / `cltdatabro-deploy-prod` (scoped to `environment:{dev,prod}` for runtime deployments).

## Conventions
- Never store static client secrets or `credentials.json` files.
- Apply `bootstrap/` manually once per Azure subscription; never manage it from CI/CD.
