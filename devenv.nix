{
  pkgs,
  lib,
  config,
  ...
}:

{
  packages = with pkgs; [
    nodejs_24
    pre-commit
  ];

  env = {
    # Playwright uses the Chromium built by Nix, locally and in CI, so
    # screenshots match on both.
    PLAYWRIGHT_BROWSERS_PATH = "${pkgs.playwright-driver.browsers}";
    PLAYWRIGHT_SKIP_VALIDATE_HOST_REQUIREMENTS = "true";
  };

  languages.opentofu.enable = true;

  scripts = {
    tf-init = {
      exec = ''cd infra && tofu init -backend-config="endpoints={s3=\"https://$CLOUDFLARE_ACCOUNT_ID.r2.cloudflarestorage.com\"}" "$@"'';
      description = "Init OpenTofu with the R2 state backend";
    };
    tf-plan = {
      exec = "cd infra && tofu plan";
      description = "Preview infra changes";
    };
    tf-apply = {
      exec = "cd infra && tofu apply";
      description = "Apply infra changes";
    };
    tf-analytics = {
      exec = ''
        token="$(cd infra && tofu output -raw analytics_token)"
        printf '{ "token": "%s" }\n' "$token" > src/analytics.json
        echo "src/analytics.json written: commit it"
      '';
      description = "Copy the Web Analytics token into the site";
    };
  };

  enterShell = ''
    echo ""
    echo "  ${config.env.DEVENV_ROOT or "site"} - Dev Environment"
    echo ""
    ${pkgs.gnused}/bin/sed -e 's| |••|g' -e 's|=| |' <<EOF | ${pkgs.util-linuxMinimal}/bin/column -t | ${pkgs.gnused}/bin/sed -e 's|^|  |' -e 's|••| |g'
    ${lib.generators.toKeyValue { } (lib.mapAttrs (_name: value: value.description) config.scripts)}
    EOF
    echo ""
  '';
}
