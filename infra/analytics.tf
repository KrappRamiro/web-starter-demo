# Cloudflare Web Analytics: free, no cookies. The site loads the beacon itself
# (src/analytics.json, read by src/layouts/Base.astro) instead of letting
# Cloudflare inject it: every response carries Cache-Control no-transform
# (src/lib/security-headers.ts), which keeps Cloudflare from rewriting the
# HTML. That also stops Bot Fight Mode's inline script, which the CSP would
# block. A site per hostname, so several sites can share one zone.
resource "cloudflare_web_analytics_site" "site" {
  account_id   = var.cloudflare_account_id
  host         = "starter-demo.krapp.dev"
  auto_install = false
}

# Public: it ends up in every page. `tf-analytics` copies it to
# src/analytics.json.
output "analytics_token" {
  value = cloudflare_web_analytics_site.site.site_token
}
