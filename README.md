# starter-demo.krapp.dev

Sitio hecho con [web-starter](https://github.com/KrappRamiro/web-starter): Astro en Cloudflare Workers, infraestructura en OpenTofu, y las prácticas para que no parezca hecho por IA.

- Desarrollo: `direnv allow`, después `npm run dev`.
- Antes de commitear: `npm run check`, `npm run test:run`, `npm run build`, `npm run test:e2e`.
- Diseño: `DESIGN.md` es la única fuente de colores, fuentes y espaciado (`npm run tokens` después de editarlo).
- Infra y primer despliegue: `infra/README.md`.
- Contexto y decisiones: `docs/`.
- Actualizar desde el template: `nix run nixpkgs#copier -- update --defaults`, después `npm install` y `npx prettier --write .`.

Cada push a `main` con la CI en verde despliega. Cada pull request tiene su preview.
