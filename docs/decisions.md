# Decisions

- ESLint stays on 9: the React plugin in `eslint-config-next` 16.2.0 crashes on ESLint 10.
- Vitest runs the unit tests with its default config; tests sit next to the code they cover.
- CIELAB gives up chroma only when changing L* alone cannot reach the target, so results that already met the target stay the same.
- When a target is unreachable, every algorithm returns the closest it can get (black or white, whichever contrasts more).
- CI is one job with sequential steps; its `SITE_URL` and `SITE_NAME` are placeholders used only for the build.
- Hex fields keep invalid text visible instead of filtering or truncating it, so a typo or pasted color name never turns into a different valid color.
- `normalizeHex` keeps its black fallback for internal callers; user input goes through `parseHex`, which returns `null` when invalid.
- The page reads its state from the URL on the server, so shared links render without a flash of the default colors; the page is therefore rendered per request.
- The URL is rewritten in place (no history entries) and always lists every setting, so links keep working if a default changes.
- Copied CSS variables are named `--foreground` and `--background`.
- The link preview is one static 1200×630 PNG (`app/opengraph-image.png`) for the whole site, so no fonts or rendering code ship for it; it shows the default color pair after the CIELAB fix.
- CI starts only by hand (`workflow_dispatch`) to save GitHub Actions minutes; checks run locally before merging.
- Only interface components the app uses are kept in `components/ui`; add others with the shadcn CLI when needed.
- The interface is black and white only (red for errors), so the only color on the page is the pair being edited; pass is solid and fail is outlined instead of green and red.
- Light and dark follow the system setting; there is no theme switch.
- The large ratio and the preview are painted in the output pair and may be illegible on purpose; the same information is always repeated in the interface colors.
- The preview uses the two exact colors without tints, because a tint has a different contrast than the ratio shown.
- Archivo is the only typeface; its width axis gives the wide cut used for the wordmark, ratio and values.
