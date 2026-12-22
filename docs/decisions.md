# Decisions

- Hex fields keep invalid text visible instead of filtering or truncating it, so a typo or pasted color name never turns into a different valid color.
- `normalizeHex` keeps its black fallback for internal callers; user input goes through `parseHex`, which returns `null` when invalid.
