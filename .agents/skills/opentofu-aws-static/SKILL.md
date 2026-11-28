---
name: opentofu-aws-static
description: Provisions and validates OpenTofu (tofu) infrastructure in infra/aws for private S3 static hosting, CloudFront OAC, clean-URL rewrite functions, and GitHub Actions OIDC IAM roles. Use when creating or modifying `.tf` files.
---

# OpenTofu AWS Static Hosting Instructions
1. **Directory & State:** Place AWS infrastructure in `infra/aws/` (`versions.tf`, `variables.tf`, `s3.tf`, `cloudfront.tf`, `oidc.tf`, `outputs.tf`). Configure an S3 remote backend with state encryption enabled.
2. **Private S3 + CloudFront OAC:**
   - Enforce `aws_s3_bucket_public_access_block` (all four flags `true`).
   - Create `aws_cloudfront_origin_access_control` (`signing_behavior = "always"`, `signing_protocol = "sigv4"`).
   - Restrict `aws_s3_bucket_policy` to `cloudfront.amazonaws.com` scoped by `AWS:SourceArn` matching the distribution ARN.
3. **Clean URL Routing (Next.js Static Export):**
   - Attach a `viewer-request` `aws_cloudfront_function` that appends `index.html` to directory paths (e.g., `/projects` or `/projects/` -> `/projects/index.html`) so Next.js App Router static routes resolve without 403/404 errors.
4. **GitHub Actions OIDC Role:**
   - Create/reference `aws_iam_openid_connect_provider` for `token.actions.githubusercontent.com` (`aud = "sts.amazonaws.com"`).
   - Scope the deploy IAM role trust policy `sub` claim strictly to `repo:ksaraboji/cltdatabro:*` and grant least-privilege `s3:PutObject`, `s3:DeleteObject`, `s3:ListBucket` on the site bucket plus `cloudfront:CreateInvalidation` on the distribution.
5. **Security & Lint Gate:** Run `tofu fmt -check`, `tofu validate`, `tflint`, and `trivy config .` inside `infra/aws/`.
