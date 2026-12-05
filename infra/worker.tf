data "cloudflare_zone" "site" {
  filter = {
    account_id = var.cloudflare_account_id
    name       = "krapp.dev"
  }
}

# The Worker itself: only the name. The code, bindings, vars and compatibility
# settings come from wrangler.jsonc and are deployed with `wrangler deploy`
# (.github/workflows/deploy.yml), so OpenTofu must not manage them.
resource "cloudflare_worker" "site" {
  account_id = var.cloudflare_account_id
  name       = "web-starter-demo"

  # Mirror wrangler.jsonc (observability.enabled, workers_dev = false,
  # preview_urls = true) so `wrangler deploy` and OpenTofu agree. Pull request
  # Previews live on workers.dev, which adds X-Robots-Tag: noindex.
  observability = {
    enabled = true
  }
  subdomain = {
    enabled          = false
    previews_enabled = true
  }

  # Every `wrangler deploy` adds the tag "cf:service=<name>". Without this,
  # each deploy leaves a diff that OpenTofu would try to remove.
  lifecycle {
    ignore_changes = [tags]
  }
}

resource "cloudflare_workers_custom_domain" "site" {
  account_id = var.cloudflare_account_id
  zone_id    = data.cloudflare_zone.site.id
  hostname   = "starter-demo.krapp.dev"
  service    = cloudflare_worker.site.name
}

