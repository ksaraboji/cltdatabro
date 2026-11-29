terraform {
  required_version = ">= 1.8.0"

  backend "s3" {}

  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 5.0"
    }
  }
}

provider "aws" {
  region = var.aws_region

  default_tags {
    tags = {
      Project     = "cltdatabro"
      Environment = var.environment
      ManagedBy   = "opentofu"
      Layer       = "site"
    }
  }
}

provider "aws" {
  alias  = "us_east_1"
  region = "us-east-1"

  default_tags {
    tags = {
      Project     = "cltdatabro"
      Environment = var.environment
      ManagedBy   = "opentofu"
      Layer       = "site"
    }
  }
}
