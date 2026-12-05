# Infra of starter-demo.krapp.dev

Everything on Cloudflare that is not the site's code is declared here with
OpenTofu (`tofu`, never `terraform`). Nothing is configured by hand in the
Cloudflare dashboard. The code of the Worker is uploaded by `wrangler deploy`
(`.github/workflows/deploy.yml`); OpenTofu only creates the empty Worker and
its domains.

Resources (a list, not a table: table columns pad to the longest cell, so
every rename would reformat the whole table and conflict on `copier update`):

- `cloudflare_worker.site`: the Worker `web-starter-demo` (name,
  observability, Preview URLs).
- `cloudflare_workers_custom_domain.site`: `starter-demo.krapp.dev` points to the Worker.
- `cloudflare_web_analytics_site.site`: cookieless Web Analytics for this
  hostname; the site loads the beacon itself.

State: R2 bucket `krapp-tofu-state`, key `sites/web-starter-demo/terraform.tfstate`,
created once per account by `bootstrap/` in the web-starter repo. Commit
`infra/.terraform.lock.hcl`.

## Credentials

One file shared by every web-starter site, outside any repo, mode 600:
`~/.config/web-starter/cloudflare.env`. `.envrc.local` loads it. Never print
it and never commit it.

```sh
export CLOUDFLARE_API_TOKEN="..."   # account token, permissions below
export CLOUDFLARE_ACCOUNT_ID="..."  # 32 hex characters
export R2_ACCESS_KEY_ID="..."       # R2 > Manage API tokens > Object Read & Write
export R2_SECRET_ACCESS_KEY="..."
```

Token permissions, for the zone `krapp.dev`:

- Account: Workers Scripts Edit, Workers R2 Storage Edit, Account Settings
  Edit. Cloudflare has no permission named after Web Analytics; its API
  answers 403 "Authentication error" until the token has Account Settings
  Edit.
- Zone: Zone Read, DNS Edit, Workers Routes Edit.

R2 speaks the S3 protocol and OpenTofu's `s3` backend reads the standard
`AWS_ACCESS_KEY_ID` and `AWS_SECRET_ACCESS_KEY` names; `.envrc.local` maps
the R2 keys to them, only inside this site.

## First deploy

The order avoids fighting Wrangler: OpenTofu creates the empty Worker first,
so `wrangler deploy` uploads to that same Worker and nothing needs importing.

1. **GitHub secrets, before the first push to `main`.** `gh` picks the account
   by repo owner, so always pass `-R`. Values come from the env file, never
   pasted:

   ```bash
   direnv exec . bash -c 'test -n "$CLOUDFLARE_API_TOKEN" && test -n "$CLOUDFLARE_ACCOUNT_ID"'
   direnv exec . bash -c 'gh secret set CLOUDFLARE_API_TOKEN --body "$CLOUDFLARE_API_TOKEN" -R KrappRamiro/web-starter-demo'
   direnv exec . bash -c 'gh secret set CLOUDFLARE_ACCOUNT_ID --body "$CLOUDFLARE_ACCOUNT_ID" -R KrappRamiro/web-starter-demo'
   ```

   Stop if the first line fails: `gh secret set` with an empty variable saves
   an empty secret.

2. **Init the state and create the empty Worker:**

   ```bash
   direnv exec . tf-init
   direnv exec . bash -c 'cd infra && tofu apply -target=cloudflare_worker.site'
   ```

3. **Upload the code:** `direnv exec . npm run deploy`

4. **Domains and analytics:** `direnv exec . bash -c 'cd infra && tofu apply'`,
   then `direnv exec . tf-analytics` and commit `src/analytics.json`. The
   token is public (it ends up in every page); until it is there, pages load
   no beacon.

5. **The plan must come back empty:** `direnv exec . tf-plan`. If it shows
   attributes Wrangler manages, add them to `lifecycle.ignore_changes` in
   `cloudflare_worker.site`.

6. **Check production:** `curl -sI https://starter-demo.krapp.dev/` answers 200 with the
   security headers, and `/no-such-page` answers 404 with the designed page.

From then on, every push to `main` with green CI deploys.

## Things that already exist

- **A Web Analytics site for `starter-demo.krapp.dev` made in the dashboard**: import
  it, `tofu import cloudflare_web_analytics_site.site '<account_id>/<site_tag>'`
  (site tag from `GET /accounts/<id>/rum/site_info/list`). A zone-wide site
  with automatic setup injects its beacon too; `no-transform` blocks that, so
  it only stops counting this site.
- **A Worker created outside OpenTofu**: import it with
  `tofu import cloudflare_worker.site '<account_id>/<worker_id>'` (worker id
  from `GET /accounts/<id>/workers/workers`), then continue with step 4.

## Rollback

- **Bad code in production:** `direnv exec . npx wrangler rollback`, then
  revert the commit on `main` so the next push does not bring it back.
- **Take the site offline:** remove the domains without touching the Worker:
  `tofu destroy -target=cloudflare_workers_custom_domain.site`.
  `tofu apply` brings it back.

## After a template update

If `copier update` changed the `backend` block in `providers.tf`, OpenTofu
refuses to run until it is initialized again:
`direnv exec . tf-init -reconfigure`. The state stays where it is.
