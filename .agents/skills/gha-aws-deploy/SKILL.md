---
name: gha-aws-deploy
description: Creates and maintains GitHub Actions workflows in .github/workflows/ for OpenTofu PR-plan/merge-apply and Next.js static S3/CloudFront deployment across develop (dev) and main (prod) with workflow_dispatch support, only after local Mac verification passes. Use when editing CI/CD workflows or preparing deployments.
---

# GitHub Actions Build & AWS Deploy Instructions

1. **Pre-Deploy Local Gate:**
   - Before pushing changes to trigger AWS workflows, confirm `npx biome check .`, `npx tsc --noEmit`, and `npm run build` succeed locally on macOS and that `out/` has been verified via local static preview (`npx serve@latest out`).
2. **Promotion & Trigger Architecture (`develop` -> `main`):**
   - **Infrastructure Workflow (`.github/workflows/infra-aws.yml`):**
     - `pull_request` on `develop` or `main` (paths `infra/aws/**`): Runs `tofu init -backend-config="envs/<target>.hcl"`, `tofu fmt -check`, `tofu validate`, `tflint`, `trivy config .`, and posts the `tofu plan` output as a PR comment without applying.
     - `push` to `develop` (paths `infra/aws/**`): Applies the saved `tfplan` to `dev` (`aws/dev/terraform.tfstate`).
     - `push` to `main` via PR merge (paths `infra/aws/**`): Applies the saved `tfplan` to `prod` (`aws/prod/terraform.tfstate`).
     - `workflow_dispatch`: Exposes `environment` (`dev` | `prod`) and `action` (`plan` | `apply`) dropdown inputs for manual drift checks or re-runs.
     - Always configure `concurrency` (`cancel-in-progress: false`) per environment so two `tofu apply` jobs never race.
   - **Frontend Workflow (`.github/workflows/deploy-frontend.yml`):**
     - `pull_request` on `develop` or `main`: Runs `npm ci`, `npx biome ci .`, `npx tsc --noEmit`, and `npm run build` as a build gate without deploying.
     - `push` to `develop` or `main` (ignoring `infra/**` and `.agents/**`) + `workflow_dispatch`: Builds `out/` and deploys to the matching `dev` or `prod` S3 bucket and CloudFront distribution.
3. **GitHub Environments & OIDC Auth:**
   - Dynamically resolve the GitHub Environment (`dev` vs. `prod`) on each job so GitHub injects the matching OIDC `sub` claim and environment variables (`vars.AWS_DEPLOY_ROLE_ARN`, `vars.S3_BUCKET_NAME`, `vars.CLOUDFRONT_DIST_ID`).
   - Declare minimal `permissions` (`id-token: write`, `contents: read`, plus `pull-requests: write` on plan jobs) and authenticate via `aws-actions/configure-aws-credentials@v4` with zero static AWS keys.
4. **Two-Pass S3 Sync & CloudFront Invalidation:**
   - Pass 1 (hashed immutable assets):
     `aws s3 sync out/_next/static s3://$S3_BUCKET_NAME/_next/static --delete --cache-control "public,max-age=31536000,immutable"`
   - Pass 2 (HTML & root files):
     `aws s3 sync out s3://$S3_BUCKET_NAME --delete --exclude "_next/static/*" --cache-control "public,max-age=0,must-revalidate"`
   - Invalidate CloudFront:
     `aws cloudfront create-invalidation --distribution-id $CLOUDFRONT_DIST_ID --paths "/*"`
