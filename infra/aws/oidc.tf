data "aws_caller_identity" "current" {}

variable "tofu_state_bucket_name" {
  description = "S3 bucket storing OpenTofu remote state (defaults to cltdatabro-tofu-state-<account_id>)"
  type        = string
  default     = null
}

locals {
  state_bucket = coalesce(
    var.tofu_state_bucket_name,
    "cltdatabro-tofu-state-${data.aws_caller_identity.current.account_id}"
  )

  environments = {
    dev = {
      sub_claims = [
        "repo:ksaraboji/cltdatabro:environment:dev",
        "repo:ksaraboji/cltdatabro:pull_request"
      ]
      state_prefix = "aws/dev/*"
    }
    prod = {
      sub_claims = [
        "repo:ksaraboji/cltdatabro:environment:prod"
      ]
      state_prefix = "aws/prod/*"
    }
  }
}

# 1. Register GitHub as an OIDC Identity Provider in AWS (one per AWS account)
resource "aws_iam_openid_connect_provider" "github" {
  url            = "https://token.actions.githubusercontent.com"
  client_id_list = ["sts.amazonaws.com"]
}

# 2. Trust policies restricting access per GitHub Environment in ksaraboji/cltdatabro
data "aws_iam_policy_document" "github_oidc_trust" {
  for_each = local.environments

  statement {
    effect  = "Allow"
    actions = ["sts:AssumeRoleWithWebIdentity"]

    principals {
      type        = "Federated"
      identifiers = [aws_iam_openid_connect_provider.github.arn]
    }

    condition {
      test     = "StringEquals"
      variable = "token.actions.githubusercontent.com:aud"
      values   = ["sts.amazonaws.com"]
    }

    condition {
      test     = "StringLike"
      variable = "token.actions.githubusercontent.com:sub"
      values   = each.value.sub_claims
    }
  }
}

# 3. Environment-specific IAM Roles assumed by GitHub Actions
resource "aws_iam_role" "github_deploy" {
  for_each           = local.environments
  name               = "cltdatabro-github-${each.key}"
  assume_role_policy = data.aws_iam_policy_document.github_oidc_trust[each.key].json
}

# 4. Permissions policies attached to each environment role
data "aws_iam_policy_document" "github_deploy_permissions" {
  for_each = local.environments

  # OpenTofu remote state access scoped to each environment's key prefix
  statement {
    sid    = "OpenTofuStateAccess"
    effect = "Allow"
    actions = [
      "s3:GetObject",
      "s3:PutObject",
      "s3:DeleteObject",
      "s3:ListBucket"
    ]
    resources = [
      "arn:aws:s3:::${local.state_bucket}",
      "arn:aws:s3:::${local.state_bucket}/${each.value.state_prefix}"
    ]
  }

  # Static site deployment + infra provisioning
  statement {
    sid    = "StaticSiteAndInfraManagement"
    effect = "Allow"
    actions = [
      "s3:*",
      "cloudfront:*",
      "iam:GetRole",
      "iam:GetRolePolicy",
      "iam:ListRolePolicies",
      "iam:ListAttachedRolePolicies",
      "iam:GetOpenIDConnectProvider"
    ]
    resources = ["*"]
  }
}

resource "aws_iam_role_policy" "github_deploy" {
  for_each = local.environments
  name     = "cltdatabro-${each.key}-deploy-policy"
  role     = aws_iam_role.github_deploy[each.key].id
  policy   = data.aws_iam_policy_document.github_deploy_permissions[each.key].json
}

output "github_deploy_role_arns" {
  description = "IAM Role ARNs for GitHub Environments (dev and prod)"
  value       = { for env, role in aws_iam_role.github_deploy : env => role.arn }
}
