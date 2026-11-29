variable "root_domain" {
  description = "Primary Route 53 hosted zone domain name"
  type        = string
  default     = "cltdatabro.com"
}

resource "aws_route53_zone" "primary" {
  name    = var.root_domain
  comment = "Managed by OpenTofu bootstrap for ksaraboji/cltdatabro"

  lifecycle {
    prevent_destroy = true
  }
}
