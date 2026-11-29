data "aws_caller_identity" "current" {}

variable "tofu_state_bucket_name" {
  description = "S3 bucket storing OpenTofu remote state (defaults to cltdatabro-tofu-state-<account_id>)"
  type        = string
  default     = null
}

locals {
  state_bucket_name = coalesce(
    var.tofu_state_bucket_name,
    "cltdatabro-tofu-state-${data.aws_caller_identity.current.account_id}"
  )
}

# trivy:ignore:AVD-AWS-0089 -- Access logging omitted for low-volume OpenTofu state bucket
resource "aws_s3_bucket" "tofu_state" {
  bucket = local.state_bucket_name

  lifecycle {
    prevent_destroy = true
  }
}

resource "aws_s3_bucket_public_access_block" "tofu_state" {
  bucket = aws_s3_bucket.tofu_state.id

  block_public_acls       = true
  block_public_policy     = true
  ignore_public_acls      = true
  restrict_public_buckets = true
}

resource "aws_s3_bucket_versioning" "tofu_state" {
  bucket = aws_s3_bucket.tofu_state.id

  versioning_configuration {
    status = "Enabled"
  }
}

# trivy:ignore:AVD-AWS-0132 -- SSE-S3 (AES256) used intentionally to avoid KMS key management overhead
resource "aws_s3_bucket_server_side_encryption_configuration" "tofu_state" {
  bucket = aws_s3_bucket.tofu_state.id

  rule {
    apply_server_side_encryption_by_default {
      sse_algorithm = "AES256"
    }
  }
}
