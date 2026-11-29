---
name: opentofu-aws-static
description: Provisions and validates OpenTofu (tofu) infrastructure under infra/{aws,gcp,azure}/, focusing on AWS two-module static hosting (infra/aws/bootstrap/ and infra/aws/site/) for private S3, CloudFront OAC, clean-URL rewrite functions, Route 53/ACM custom domains (dev.cltdatabro.com and cltdatabro.com), and dev/prod GitHub OIDC IAM roles. Always targets the dev environment by default. Use when creating or modifying `.tf`, `.hcl`, or `.tfvars` files.
---

# OpenTofu Multi-Cloud & AWS Static Hosting Instructions

1. **Multi-Cloud Directory & Two-Module Split:**
   - Organize infrastructure by cloud provider under `infra/{aws,gcp,azure}/`.
   - Separate one-time manual `bootstrap/` modules from CI/CD-managed environment modules (`site/` or `services/`):
     - **`infra/aws/bootstrap/`** (manual one-time apply): S3 remote state bucket (`cltdatabro-tofu-state-<account_id>`), Route 53 Hosted Zone (`cltdatabro.com`), GitHub OIDC Identity Provider (`token.actions.githubusercontent.com`), and split IAM roles (`cltdatabro-tofu-dev`, `cltdatabro-tofu-prod`, `cltdatabro-deploy-dev`, `cltdatabro-deploy-prod`) allowing `pull_request` OIDC claims for PR plans.
     - **`infra/aws/site/`** (CI/CD-managed per environment): Private S3 bucket, CloudFront OAC, clean-URL `viewer-request` function, `us-east-1` ACM certificates, and Route 53 Alias records referencing `data "aws_route53_zone"` for `cltdatabro.com`.
   - Isolate environment configs in `infra/aws/site/envs/`:
     - `dev.hcl` (`key = "aws/dev/site.tfstate"`) and `dev.tfvars`
     - `prod.hcl` (`key = "aws/prod/site.tfstate"`) and `prod.tfvars`
   - **Strict `dev` vs. `prod` Resource Isolation (AWS, GCP, Azure):** Every runtime resource must be distinct per environment (`*-dev-*` vs. `*-prod-*`: separate S3 buckets, CloudFront distributions, OACs, CloudFront functions, ACM certs, DNS records, and separate GCP/Azure services, storage, and identities). Never share runtime resources between `dev` and `prod`.

2. **Local `dev` Default & No Local `apply` Against CI/CD or `prod` State:**
   - Any local `tofu plan` in `infra/aws/site/` must target `dev`:
     ```bash
     tofu init -reconfigure -backend-config=envs/dev.hcl
     tofu plan -var-file=envs/dev.tfvars -out=tfplan
     ```
   - **Never** run `tofu apply` locally against CI/CD-managed (`site/`) or `prod` state; `dev` and `prod` site applies run via GitHub Actions on PR merges to `develop` and `main` (or explicit `workflow_dispatch` with human approval).

3. **Private S3 + CloudFront OAC:**
   - Parameterize resource names with `var.environment` (`dev` or `prod`) so `dev` and `prod` buckets and distributions coexist cleanly.
   - Enforce `aws_s3_bucket_public_access_block` (all four flags `true`).
   - Create `aws_cloudfront_origin_access_control` (`signing_behavior = "always"`, `signing_protocol = "sigv4"`).
   - Restrict `aws_s3_bucket_policy` to `cloudfront.amazonaws.com` scoped by `AWS:SourceArn` matching the distribution ARN.

4. **Clean URL Routing (Next.js Static Export):**
   - Attach a `viewer-request` `aws_cloudfront_function` that appends `index.html` to directory paths (e.g., `/projects` or `/projects/` -> `/projects/index.html`) so Next.js App Router static routes resolve without 403/404 errors.
   - In `prod`, redirect `www.cltdatabro.com` to `https://cltdatabro.com` at the viewer-request edge function.

5. **Custom Domains, ACM & Route 53 (`dev.cltdatabro.com` & `cltdatabro.com`):**
   - Map `dev` to `dev.cltdatabro.com` (attaching a CloudFront Response Headers Policy with `X-Robots-Tag: noindex, nofollow` so search engines do not index staging) and `prod` to `cltdatabro.com` (with `www.cltdatabro.com` SAN and apex redirect).
   - Provision DNS-validated `aws_acm_certificate` resources explicitly in `us-east-1` (`provider = aws.us_east_1`) and create Route 53 `A` + `AAAA` Alias records pointing to each environment's CloudFront distribution.

6. **Security, Validation & Documentation Gate:**
   - Run `tofu fmt -check`, `tofu validate`, `tflint`, and `trivy config .` in both `infra/aws/bootstrap/` and `infra/aws/site/` before concluding any infrastructure change.
   - Update `README.md` and `docs/` (architecture details, directory structure, Mermaid diagrams, and environment variables) whenever infrastructure modules, cloud providers, or resources change, and regenerate + embed PNGs in `docs/diagrams/` via `python3 docs/scripts/render_diagrams.py` whenever diagrams are added or updated.
