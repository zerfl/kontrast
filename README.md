# kontrast

[kontrast.dev](https://kontrast.dev) turns two colors into a pair that meets WCAG contrast. Choose which color to keep and a target (AA or AAA), and it adjusts the other color until the pair passes. Copy the result as hex or CSS variables, or share it as a link.

Built with Next.js, React and Tailwind CSS. There is no database.

## Setup

You need Node.js 22 and pnpm 10.

```sh
pnpm install
cp .env.template .env.local
pnpm dev
```

Fill in `.env.local` before starting. `SITE_URL` is required, for the dev server and for builds:

| Variable | Meaning | Example |
| --- | --- | --- |
| `SITE_URL` | Full address of the site, used in metadata and link previews | `http://localhost:3000` |
| `SITE_NAME` | Site name used in metadata (optional, defaults to `kontrast`) | `kontrast` |

The app then runs at http://localhost:3000.

## Commands

| Command | What it does |
| --- | --- |
| `pnpm dev` | Start the dev server |
| `pnpm lint` | Run ESLint |
| `pnpm typecheck` | Check types |
| `pnpm test` | Run the unit tests |
| `pnpm build` | Build for production |
| `pnpm start` | Serve the production build |

## Checks and deployment

Run lint, type check, tests and build locally before merging. CI runs the same checks, but only when started by hand: open **Actions → CI → Run workflow** on GitHub, or run `gh workflow run ci.yml --ref <branch>`.

Merging to `main` deploys the live site through Vercel. `SITE_URL` must be set for Production in the Vercel project. Preview builds need no variables: they use the address Vercel gives each deployment (`VERCEL_URL`).

Design decisions are recorded in [docs/decisions.md](docs/decisions.md).
