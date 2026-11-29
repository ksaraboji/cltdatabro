variable "environment" {
  description = "Deployment environment (dev or prod)"
  type        = string

  validation {
    condition     = contains(["dev", "prod"], var.environment)
    error_message = "environment must be either 'dev' or 'prod'."
  }
}

variable "aws_region" {
  description = "Primary AWS region for S3 origin bucket"
  type        = string
  default     = "us-east-1"
}

variable "root_domain" {
  description = "Root Route 53 hosted zone domain"
  type        = string
  default     = "cltdatabro.com"
}

variable "domain_name" {
  description = "Primary domain name for this environment (e.g. dev.cltdatabro.com or cltdatabro.com)"
  type        = string
}

variable "enable_www_redirect" {
  description = "Whether to attach www.<domain_name> SAN and redirect www to apex"
  type        = bool
  default     = false
}

variable "enable_noindex" {
  description = "Whether to emit X-Robots-Tag: noindex, nofollow response header (true for dev)"
  type        = bool
  default     = true
}
