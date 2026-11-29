locals {
  hostinger_dkim_selectors = toset(["a", "b", "c"])
}

resource "aws_route53_record" "hostinger_mx" {
  zone_id = aws_route53_zone.primary.zone_id
  name    = var.root_domain
  type    = "MX"
  ttl     = 14400
  records = [
    "5 mx1.hostinger.com",
    "10 mx2.hostinger.com",
  ]
}

resource "aws_route53_record" "hostinger_spf" {
  zone_id = aws_route53_zone.primary.zone_id
  name    = var.root_domain
  type    = "TXT"
  ttl     = 3600
  records = [
    "v=spf1 include:_spf.mail.hostinger.com ~all",
  ]
}

resource "aws_route53_record" "hostinger_dkim" {
  for_each = local.hostinger_dkim_selectors

  zone_id = aws_route53_zone.primary.zone_id
  name    = "hostingermail-${each.value}._domainkey.${var.root_domain}"
  type    = "CNAME"
  ttl     = 300
  records = [
    "hostingermail-${each.value}.dkim.mail.hostinger.com",
  ]
}

resource "aws_route53_record" "hostinger_dmarc" {
  zone_id = aws_route53_zone.primary.zone_id
  name    = "_dmarc.${var.root_domain}"
  type    = "TXT"
  ttl     = 3600
  records = [
    "v=DMARC1; p=none",
  ]
}
