# Decisions

- ESLint stays on 9: the React plugin in `eslint-config-next` 16.2.0 crashes on ESLint 10.
- Vitest runs the unit tests with its default config; tests sit next to the code they cover.
- CIELAB gives up chroma only when changing L* alone cannot reach the target, so results that already met the target stay the same.
- When a target is unreachable, every algorithm returns the closest it can get (black or white, whichever contrasts more).
- CI is one job with sequential steps; its `SITE_URL` and `SITE_NAME` are placeholders used only for the build.
