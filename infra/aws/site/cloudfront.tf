data "aws_cloudfront_cache_policy" "caching_optimized" {
  name = "Managed-CachingOptimized"
}

resource "aws_cloudfront_origin_access_control" "site" {
  name                              = "cltdatabro-${var.environment}-oac"
  description                       = "OAC for cltdatabro ${var.environment} static site bucket"
  origin_access_control_origin_type = "s3"
  signing_behavior                  = "always"
  signing_protocol                  = "sigv4"
}

locals {
  viewer_request_code_www = <<-EOT
    function handler(event) {
      var request = event.request;
      var headers = request.headers;
      var host = headers.host ? headers.host.value : "";

      if (host === "www.${var.domain_name}") {
        return {
          statusCode: 301,
          statusDescription: "Moved Permanently",
          headers: {
            location: { value: "https://${var.domain_name}" + request.uri }
          }
        };
      }

      var uri = request.uri;
      if (uri.endsWith("/")) {
        request.uri += "index.html";
      } else if (!uri.includes(".")) {
        request.uri += "/index.html";
      }

      return request;
    }
  EOT

  viewer_request_code_standard = <<-EOT
    function handler(event) {
      var request = event.request;
      var uri = request.uri;

      if (uri.endsWith("/")) {
        request.uri += "index.html";
      } else if (!uri.includes(".")) {
        request.uri += "/index.html";
      }

      return request;
    }
  EOT

  viewer_request_code = var.enable_www_redirect ? local.viewer_request_code_www : local.viewer_request_code_standard
}

resource "aws_cloudfront_function" "viewer_request" {
  name    = "cltdatabro-${var.environment}-clean-urls"
  runtime = "cloudfront-js-2.0"
  comment = "Clean URL index.html rewrite${var.enable_www_redirect ? " and www apex redirect" : ""}"
  publish = true
  code    = local.viewer_request_code
}

resource "aws_cloudfront_response_headers_policy" "site" {
  name    = "cltdatabro-${var.environment}-headers"
  comment = "Security headers${var.enable_noindex ? " + noindex" : ""} for ${var.environment}"

  security_headers_config {
    content_type_options {
      override = true
    }
    frame_options {
      frame_option = "DENY"
      override     = true
    }
    referrer_policy {
      referrer_policy = "strict-origin-when-cross-origin"
      override        = true
    }
    strict_transport_security {
      access_control_max_age_sec = 31536000
      include_subdomains         = true
      preload                    = true
      override                   = true
    }
  }

  dynamic "custom_headers_config" {
    for_each = var.enable_noindex ? [1] : []
    content {
      items {
        header   = "X-Robots-Tag"
        value    = "noindex, nofollow"
        override = true
      }
    }
  }
}

# trivy:ignore:AVD-AWS-0010 -- Standard CloudFront distribution without WAF for static portfolio site
# trivy:ignore:AVD-AWS-0011 -- Access logging omitted for low-volume static portfolio site
resource "aws_cloudfront_distribution" "site" {
  enabled             = true
  is_ipv6_enabled     = true
  http_version        = "http2and3"
  price_class         = "PriceClass_100"
  default_root_object = "index.html"
  comment             = "cltdatabro ${var.environment} (${var.domain_name})"
  aliases             = var.enable_www_redirect ? [var.domain_name, "www.${var.domain_name}"] : [var.domain_name]

  origin {
    domain_name              = aws_s3_bucket.site.bucket_regional_domain_name
    origin_id                = "s3-site-${var.environment}"
    origin_access_control_id = aws_cloudfront_origin_access_control.site.id
  }

  default_cache_behavior {
    target_origin_id           = "s3-site-${var.environment}"
    viewer_protocol_policy     = "redirect-to-https"
    allowed_methods            = ["GET", "HEAD", "OPTIONS"]
    cached_methods             = ["GET", "HEAD"]
    compress                   = true
    cache_policy_id            = data.aws_cloudfront_cache_policy.caching_optimized.id
    response_headers_policy_id = aws_cloudfront_response_headers_policy.site.id

    function_association {
      event_type   = "viewer-request"
      function_arn = aws_cloudfront_function.viewer_request.arn
    }
  }

  custom_error_response {
    error_code            = 403
    response_code         = 404
    response_page_path    = "/404.html"
    error_caching_min_ttl = 60
  }

  custom_error_response {
    error_code            = 404
    response_code         = 404
    response_page_path    = "/404.html"
    error_caching_min_ttl = 60
  }

  restrictions {
    geo_restriction {
      restriction_type = "none"
    }
  }

  viewer_certificate {
    acm_certificate_arn      = aws_acm_certificate_validation.site.certificate_arn
    ssl_support_method       = "sni-only"
    minimum_protocol_version = "TLSv1.2_2021"
  }
}
