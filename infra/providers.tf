terraform {
  required_providers {
    cloudflare = {
      source  = "cloudflare/cloudflare"
      version = "~> 5"
    }
  }

  # State in the R2 bucket made by web-starter's bootstrap/, one key per site.
  # R2 speaks S3; the endpoint carries the account ID, which a backend block
  # cannot read from a variable, so `tf-init` (devenv.nix) passes it with
  # -backend-config. Credentials come from AWS_ACCESS_KEY_ID and
  # AWS_SECRET_ACCESS_KEY, set in .envrc.local from the R2 keys.
  backend "s3" {
    bucket = "krapp-tofu-state"
    key    = "sites/web-starter-demo/terraform.tfstate"
    region = "auto"

    use_path_style              = true
    skip_credentials_validation = true
    skip_metadata_api_check     = true
    skip_region_validation      = true
    skip_requesting_account_id  = true
    skip_s3_checksum            = true

    # R2 honors conditional writes, so the state lock works (bootstrap/README.md
    # in web-starter).
    use_lockfile = true
  }
}

provider "cloudflare" {
  api_token = var.cloudflare_api_token
}
