# Cloudflare Web Analytics: free, no cookies. Cloudflare injects the beacon
# into pages served through its proxy (auto_install), and the site's CSP
# allows it (astro.config.mjs). Web Analytics keeps one site per zone: if the
# zone already has one, import it instead of creating it (infra/README.md).
resource "cloudflare_web_analytics_site" "site" {
  account_id   = var.cloudflare_account_id
  zone_tag     = data.cloudflare_zone.site.id
  auto_install = true
}
