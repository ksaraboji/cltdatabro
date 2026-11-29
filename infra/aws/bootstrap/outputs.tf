output "tofu_state_bucket_name" {
  description = "S3 bucket name for OpenTofu remote state"
  value       = aws_s3_bucket.tofu_state.bucket
}

output "route53_zone_id" {
  description = "Route 53 Hosted Zone ID for cltdatabro.com"
  value       = aws_route53_zone.primary.zone_id
}

output "route53_name_servers" {
  description = "Route 53 authoritative name servers to configure at the domain registrar"
  value       = aws_route53_zone.primary.name_servers
}

output "tofu_role_arns" {
  description = "IAM Role ARNs for OpenTofu CI/CD (AWS_TOFU_ROLE_ARN per GitHub Environment)"
  value       = { for env, role in aws_iam_role.tofu : env => role.arn }
}

output "deploy_role_arns" {
  description = "IAM Role ARNs for frontend deployment (AWS_DEPLOY_ROLE_ARN per GitHub Environment)"
  value       = { for env, role in aws_iam_role.deploy : env => role.arn }
}
