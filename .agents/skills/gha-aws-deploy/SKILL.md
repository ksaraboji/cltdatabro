---
name: gha-aws-deploy
description: Creates and maintains cloud-scoped GitHub Actions workflows in .github/workflows/ for OpenTofu PR-plan/merge-apply and Next.js static S3/CloudFront deployment across develop (dev) and main (prod) with workflow_dispatch support, only after local Mac verification passes. Use when editing CI/CD workflows or preparing deployments.
---

# GitHub Actions Build & Multi-Cloud Deploy Instructions

1. **Pre-Deploy Local & Human Approval Gate:**
   - Before pushing to `feature/*` to open a PR, confirm `npx biome check .`, `npx tsc --noEmit`, and `npm run build` succeed locally on macOS and that `out/` has been verified at `http://localhost:3000` (`npx serve@latest out -l 3000`) with explicit user sign-off.
   - Never run `git push`, `gh pr merge`, or `gh workflow run` without explicit human approval.

2. **Cloud-Scoped Workflow Convention:**
   - Scope infrastructure workflows per cloud provider using `paths:` filters and OIDC per cloud:
     - `.github/workflows/infra-aws.yml` (`paths: ["infra/aws/site/**"]`)
     - Extensible to `.github/workflows/infra-gcp.yml` (`paths: ["infra/gcp/services/**"]`) and `.github/workflows/infra-azure.yml` (`paths: ["infra/azure/services/**"]`).

3. **Promotion & Trigger Architecture (`feature/*` -> `develop` -> `main`):**
   - **AWS Infrastructure Workflow (`.github/workflows/infra-aws.yml`):**
     - `pull_request` targeting `develop`: Runs `tofu fmt -check`, `tofu init -backend-config=envs/dev.hcl`, `tofu validate`, `tflint`, `trivy config .`, and `tofu plan -var-file=envs/dev.tfvars` (`dev`) and posts the plan as a PR comment.
     - `push` to `develop` (from merged PR): Runs `tofu apply` (`dev`, `aws/dev/site.tfstate`).
     - `pull_request` targeting `main`: Runs `tofu plan -var-file=envs/prod.tfvars` (`prod`) and posts the plan as a PR comment.
     - `push` to `main` (from merged PR): Runs `tofu apply` (`prod`, `aws/prod/site.tfstate`).
     - `workflow_dispatch`: Exposes `environment` (`dev` | `prod`) and `action` (`plan` | `apply`) inputs for manual runs.
     - Enforce per-cloud, per-environment `concurrency` (`tofu-aws-${{ ... }}`, `cancel-in-progress: false`) so `tofu apply` jobs never race.
   - **Frontend Workflow (`.github/workflows/deploy-frontend.yml`):**
     - `pull_request` targeting `develop` or `main`: Runs `npm ci`, `npx biome ci .`, `npx tsc --noEmit`, and `npm run build` as a build gate without deploying.
     - `push` to `develop` (`dev` -> `dev.cltdatabro.com`) or `main` (`prod` -> `cltdatabro.com`) + `workflow_dispatch`: Builds `out/` (passing environment-specific `NEXT_PUBLIC_*` vars) and deploys to S3 + CloudFront.

4. **GitHub Environments & OIDC Auth:**
   - Dynamically resolve the GitHub Environment (`dev` vs. `prod`) on each job so GitHub injects the matching OIDC `sub` claim and environment variables:
     - `infra-aws.yml`: `vars.AWS_TOFU_ROLE_ARN`
     - `deploy-frontend.yml`: `vars.AWS_DEPLOY_ROLE_ARN`, `vars.S3_BUCKET_NAME`, `vars.CLOUDFRONT_DIST_ID`
   - Declare minimal `permissions` (`id-token: write`, `contents: read`, plus `pull-requests: write` on PR plan jobs) and authenticate via `aws-actions/configure-aws-credentials@v4` with zero static AWS keys.

5. **Two-Pass S3 Sync & CloudFront Invalidation:**
   - Pass 1 (hashed immutable assets):
     `aws s3 sync out/_next/static "s3://${S3_BUCKET_NAME}/_next/static" --delete --cache-control "public,max-age=31536000,immutable"`
   - Pass 2 (HTML & root files):
     `aws s3 sync out "s3://${S3_BUCKET_NAME}" --delete --exclude "_next/static/*" --cache-control "public,max-age=0,must-revalidate"`
   - Invalidate CloudFront:
     `aws cloudfront create-invalidation --distribution-id "${CLOUDFRONT_DIST_ID}" --paths "/*"`

6. **Documentation & Diagram Sync:**
   - Update `README.md` and `docs/` (Mermaid CI/CD diagrams, workflow descriptions, and required GitHub Environment variables) whenever workflows, triggers, or deployment steps change, and regenerate + embed PNGs in `docs/diagrams/` via `python3 docs/scripts/render_diagrams.py` whenever diagrams are added or updated.
