variable "github_repo" {
  description = "GitHub repository in owner/name format"
  type        = string
  default     = "ksaraboji/cltdatabro"
}

variable "github_oidc_sub_prefix" {
  description = "GitHub OIDC subject prefix (uses immutable owner@id/repo@id format when enabled)"
  type        = string
  default     = "repo:ksaraboji@255696633/cltdatabro@1473688572"
}

locals {
  tofu_environments = {
    dev = {
      sub_claims = [
        "${var.github_oidc_sub_prefix}:environment:dev",
        "${var.github_oidc_sub_prefix}:pull_request"
      ]
      state_prefix = "aws/dev/*"
    }
    prod = {
      sub_claims = [
        "${var.github_oidc_sub_prefix}:environment:prod",
        "${var.github_oidc_sub_prefix}:pull_request"
      ]
      state_prefix = "aws/prod/*"
    }
  }

  deploy_environments = {
    dev = {
      sub_claims = ["${var.github_oidc_sub_prefix}:environment:dev"]
    }
    prod = {
      sub_claims = ["${var.github_oidc_sub_prefix}:environment:prod"]
    }
  }
}

# 1. Register GitHub Actions as an OIDC Identity Provider in AWS (one per AWS account)
resource "aws_iam_openid_connect_provider" "github" {
  url            = "https://token.actions.githubusercontent.com"
  client_id_list = ["sts.amazonaws.com"]
}

# 2. OpenTofu CI/CD Roles (cltdatabro-tofu-dev, cltdatabro-tofu-prod)
data "aws_iam_policy_document" "tofu_oidc_trust" {
  for_each = local.tofu_environments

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

resource "aws_iam_role" "tofu" {
  for_each           = local.tofu_environments
  name               = "cltdatabro-tofu-${each.key}"
  assume_role_policy = data.aws_iam_policy_document.tofu_oidc_trust[each.key].json
}

# trivy:ignore:AVD-AWS-0057 -- Wildcard resource required for ACM/CloudFront/Route53 management across site resources
data "aws_iam_policy_document" "tofu_permissions" {
  for_each = local.tofu_environments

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
      aws_s3_bucket.tofu_state.arn,
      "${aws_s3_bucket.tofu_state.arn}/${each.value.state_prefix}"
    ]
  }

  statement {
    sid    = "SiteBucketManagement"
    effect = "Allow"
    actions = [
      "s3:CreateBucket",
      "s3:DeleteBucket",
      "s3:GetBucketLocation",
      "s3:GetBucketPolicy",
      "s3:GetBucketPublicAccessBlock",
      "s3:GetBucketVersioning",
      "s3:GetBucketTagging",
      "s3:GetEncryptionConfiguration",
      "s3:ListBucket",
      "s3:PutBucketPolicy",
      "s3:DeleteBucketPolicy",
      "s3:PutBucketPublicAccessBlock",
      "s3:PutBucketVersioning",
      "s3:PutBucketTagging",
      "s3:PutEncryptionConfiguration"
    ]
    resources = [
      "arn:aws:s3:::cltdatabro-site-${each.key}-${data.aws_caller_identity.current.account_id}"
    ]
  }

  statement {
    sid    = "SiteInfraManagement"
    effect = "Allow"
    actions = [
      "cloudfront:*",
      "acm:*",
      "route53:GetHostedZone",
      "route53:ListHostedZones",
      "route53:ListResourceRecordSets",
      "route53:ChangeResourceRecordSets",
      "route53:GetChange",
      "route53:ListTagsForResource"
    ]
    resources = ["*"]
  }
}

resource "aws_iam_role_policy" "tofu" {
  for_each = local.tofu_environments
  name     = "cltdatabro-tofu-${each.key}-policy"
  role     = aws_iam_role.tofu[each.key].id
  policy   = data.aws_iam_policy_document.tofu_permissions[each.key].json
}

# 3. Frontend Deploy Roles (cltdatabro-deploy-dev, cltdatabro-deploy-prod)
data "aws_iam_policy_document" "deploy_oidc_trust" {
  for_each = local.deploy_environments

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
      test     = "StringEquals"
      variable = "token.actions.githubusercontent.com:sub"
      values   = each.value.sub_claims
    }
  }
}

resource "aws_iam_role" "deploy" {
  for_each           = local.deploy_environments
  name               = "cltdatabro-deploy-${each.key}"
  assume_role_policy = data.aws_iam_policy_document.deploy_oidc_trust[each.key].json
}

# trivy:ignore:AVD-AWS-0057 -- CloudFront invalidation requires wildcard resource
data "aws_iam_policy_document" "deploy_permissions" {
  for_each = local.deploy_environments

  statement {
    sid    = "StaticSiteBucketSync"
    effect = "Allow"
    actions = [
      "s3:GetObject",
      "s3:PutObject",
      "s3:DeleteObject",
      "s3:ListBucket"
    ]
    resources = [
      "arn:aws:s3:::cltdatabro-site-${each.key}-${data.aws_caller_identity.current.account_id}",
      "arn:aws:s3:::cltdatabro-site-${each.key}-${data.aws_caller_identity.current.account_id}/*"
    ]
  }

  statement {
    sid       = "CloudFrontInvalidation"
    effect    = "Allow"
    actions   = ["cloudfront:CreateInvalidation"]
    resources = ["*"]
  }
}

resource "aws_iam_role_policy" "deploy" {
  for_each = local.deploy_environments
  name     = "cltdatabro-deploy-${each.key}-policy"
  role     = aws_iam_role.deploy[each.key].id
  policy   = data.aws_iam_policy_document.deploy_permissions[each.key].json
}
