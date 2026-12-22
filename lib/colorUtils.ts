// Color Utilities: conversions, contrast, and fixing algorithms
// All algorithms operate on 6-digit hex strings (e.g. "#ff3366")

export type RGB = { r: number; g: number; b: number }
export type HSL = { h: number; s: number; l: number }
export type LAB = { L: number; a: number; b: number }

export const FIXING_ALGORITHMS = [
  "binary-hsl",
  "cielab",
  "direct-luma",
  "annealing",
] as const
export type FixingAlgorithm = (typeof FIXING_ALGORITHMS)[number]

export type FixTarget = "fg" | "bg"

/* ---------- Hex <-> RGB ---------- */

/** Parses a 3 or 6 digit hex color, with or without "#". Returns null if invalid. */
export function parseHex(hex: string): string | null {
  let h = hex.trim().replace(/^#/, "")
  if (h.length === 3) {
    h = h
      .split("")
      .map((c) => c + c)
      .join("")
  }
  if (!/^[0-9a-fA-F]{6}$/.test(h)) return null
  return "#" + h.toLowerCase()
}

/** Like parseHex, but falls back to black. Use parseHex for user input. */
export function normalizeHex(hex: string): string {
  return parseHex(hex) ?? "#000000"
}

export function hexToRgb(hex: string): RGB {
  const h = normalizeHex(hex).slice(1)
  return {
    r: parseInt(h.slice(0, 2), 16),
    g: parseInt(h.slice(2, 4), 16),
    b: parseInt(h.slice(4, 6), 16),
  }
}

export function rgbToHex({ r, g, b }: RGB): string {
  const toHex = (n: number) =>
    Math.max(0, Math.min(255, Math.round(n)))
      .toString(16)
      .padStart(2, "0")
  return "#" + toHex(r) + toHex(g) + toHex(b)
}

/* ---------- RGB <-> HSL ---------- */

export function rgbToHsl({ r, g, b }: RGB): HSL {
  const rn = r / 255
  const gn = g / 255
  const bn = b / 255
  const max = Math.max(rn, gn, bn)
  const min = Math.min(rn, gn, bn)
  const l = (max + min) / 2
  let h = 0
  let s = 0
  if (max !== min) {
    const d = max - min
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min)
    switch (max) {
      case rn:
        h = (gn - bn) / d + (gn < bn ? 6 : 0)
        break
      case gn:
        h = (bn - rn) / d + 2
        break
      case bn:
        h = (rn - gn) / d + 4
        break
    }
    h /= 6
  }
  return { h: h * 360, s: s * 100, l: l * 100 }
}

export function hslToRgb({ h, s, l }: HSL): RGB {
  const hn = ((h % 360) + 360) % 360 / 360
  const sn = Math.max(0, Math.min(1, s / 100))
  const ln = Math.max(0, Math.min(1, l / 100))
  if (sn === 0) {
    const v = Math.round(ln * 255)
    return { r: v, g: v, b: v }
  }
  const hue2rgb = (p: number, q: number, t: number) => {
    let tt = t
    if (tt < 0) tt += 1
    if (tt > 1) tt -= 1
    if (tt < 1 / 6) return p + (q - p) * 6 * tt
    if (tt < 1 / 2) return q
    if (tt < 2 / 3) return p + (q - p) * (2 / 3 - tt) * 6
    return p
  }
  const q = ln < 0.5 ? ln * (1 + sn) : ln + sn - ln * sn
  const p = 2 * ln - q
  return {
    r: Math.round(hue2rgb(p, q, hn + 1 / 3) * 255),
    g: Math.round(hue2rgb(p, q, hn) * 255),
    b: Math.round(hue2rgb(p, q, hn - 1 / 3) * 255),
  }
}

/* ---------- RGB <-> LAB (via XYZ, D65) ---------- */

function srgbToLinear(c: number): number {
  const cn = c / 255
  return cn <= 0.04045 ? cn / 12.92 : Math.pow((cn + 0.055) / 1.055, 2.4)
}

function linearToSrgb(c: number): number {
  const v = c <= 0.0031308 ? c * 12.92 : 1.055 * Math.pow(c, 1 / 2.4) - 0.055
  return Math.max(0, Math.min(255, Math.round(v * 255)))
}

export function rgbToXyz({ r, g, b }: RGB) {
  const R = srgbToLinear(r)
  const G = srgbToLinear(g)
  const B = srgbToLinear(b)
  // D65
  return {
    x: (R * 0.4124564 + G * 0.3575761 + B * 0.1804375) * 100,
    y: (R * 0.2126729 + G * 0.7151522 + B * 0.072175) * 100,
    z: (R * 0.0193339 + G * 0.119192 + B * 0.9503041) * 100,
  }
}

export function xyzToRgb({ x, y, z }: { x: number; y: number; z: number }): RGB {
  const X = x / 100
  const Y = y / 100
  const Z = z / 100
  const R = X * 3.2404542 + Y * -1.5371385 + Z * -0.4985314
  const G = X * -0.969266 + Y * 1.8760108 + Z * 0.041556
  const B = X * 0.0556434 + Y * -0.2040259 + Z * 1.0572252
  return {
    r: linearToSrgb(R),
    g: linearToSrgb(G),
    b: linearToSrgb(B),
  }
}

// D65 reference white
const LAB_REF = { x: 95.047, y: 100.0, z: 108.883 }

function f(t: number) {
  const delta = 6 / 29
  return t > Math.pow(delta, 3)
    ? Math.cbrt(t)
    : t / (3 * delta * delta) + 4 / 29
}

function fInv(t: number) {
  const delta = 6 / 29
  return t > delta ? Math.pow(t, 3) : 3 * delta * delta * (t - 4 / 29)
}

export function rgbToLab(rgb: RGB): LAB {
  const { x, y, z } = rgbToXyz(rgb)
  const fx = f(x / LAB_REF.x)
  const fy = f(y / LAB_REF.y)
  const fz = f(z / LAB_REF.z)
  return {
    L: 116 * fy - 16,
    a: 500 * (fx - fy),
    b: 200 * (fy - fz),
  }
}

export function labToRgb({ L, a, b }: LAB): RGB {
  const fy = (L + 16) / 116
  const fx = a / 500 + fy
  const fz = fy - b / 200
  const x = LAB_REF.x * fInv(fx)
  const y = LAB_REF.y * fInv(fy)
  const z = LAB_REF.z * fInv(fz)
  return xyzToRgb({ x, y, z })
}

/* ---------- Relative Luminance & Contrast (WCAG) ---------- */

export function relativeLuminance(rgb: RGB): number {
  const R = srgbToLinear(rgb.r)
  const G = srgbToLinear(rgb.g)
  const B = srgbToLinear(rgb.b)
  return 0.2126 * R + 0.7152 * G + 0.0722 * B
}

export function contrastRatio(hex1: string, hex2: string): number {
  const L1 = relativeLuminance(hexToRgb(hex1))
  const L2 = relativeLuminance(hexToRgb(hex2))
  const lighter = Math.max(L1, L2)
  const darker = Math.min(L1, L2)
  return (lighter + 0.05) / (darker + 0.05)
}

/**
 * Maximum WCAG contrast the given color can ever achieve against ANY other color.
 * The theoretical optimum is always pure black (#000) or pure white (#fff),
 * whichever is farther from the color's relative luminance.
 * Useful to detect "mathematically impossible" auto-fix situations when one
 * side is locked: if this value is below the target, no partner color exists
 * that can satisfy the target — the locked color itself must change.
 */
export function maxPossibleContrast(hex: string): number {
  const L = relativeLuminance(hexToRgb(hex))
  const vsWhite = 1.05 / (L + 0.05)
  const vsBlack = (L + 0.05) / 0.05
  return Math.max(vsWhite, vsBlack)
}

export function wcagGrade(ratio: number) {
  return {
    aa: ratio >= 4.5,
    aaa: ratio >= 7,
    aaLarge: ratio >= 3,
    aaaLarge: ratio >= 4.5,
  }
}

/* ---------- Fixing Algorithms ----------
   Each takes: (fg, bg, target, lockedSide, bias) where bias ∈ [-100, 100].
   lockedSide indicates which color is FIXED (the other gets adjusted).
   Returns: { fg, bg } new hex values.
*/

type FixArgs = {
  fg: string
  bg: string
  target: number
  locked: FixTarget // 'fg' means FG is locked, adjust BG; vice versa
  bias: number // -100 (darker) .. +100 (lighter)
}

function adjusting(args: FixArgs): "fg" | "bg" {
  return args.locked === "fg" ? "bg" : "fg"
}

type SearchResult = { bestRatio: number; distance: number }

/* Choose between the lighter and the darker search result: the valid one
 * closest to the original, or the higher ratio when neither is valid. */
function pickBetter<T extends SearchResult>(
  lighter: T,
  darker: T,
  target: number,
): T {
  const lighterOk = lighter.bestRatio >= target
  const darkerOk = darker.bestRatio >= target
  if (lighterOk && darkerOk) {
    return lighter.distance <= darker.distance ? lighter : darker
  }
  return lighter.bestRatio >= darker.bestRatio ? lighter : darker
}

/* 1. Binary search in HSL lightness
 *
 * IMPORTANT: we search BOTH directions (darker AND lighter) and pick the
 * winner. The previous heuristic (`lockedLum < 0.5` → go lighter) misses
 * valid dark solutions whenever the locked color's luminance sits in
 * ~[0.18, 0.5] — e.g. a mid-green like #95c11f can only reach ~1.8:1
 * against white but ~10:1 against black. An explicit `bias` from the user
 * still forces direction because that's a deliberate manual override.
 */
export function fixBinaryHsl(args: FixArgs): { fg: string; bg: string } {
  const side = adjusting(args)
  const targetHex = side === "fg" ? args.fg : args.bg
  const hsl = rgbToHsl(hexToRgb(targetHex))

  const ratioOf = (color: HSL) => {
    const hex = rgbToHex(hslToRgb(color))
    return side === "fg"
      ? contrastRatio(hex, args.bg)
      : contrastRatio(args.fg, hex)
  }

  const search = (goLighter: boolean) => {
    let lo = goLighter ? hsl.l : 0
    let hi = goLighter ? 100 : hsl.l
    let best = { ...hsl, l: goLighter ? 100 : 0 }
    let bestRatio = ratioOf(best)
    for (let i = 0; i < 40; i++) {
      const mid = (lo + hi) / 2
      const candidate = { ...hsl, l: mid }
      const ratio = ratioOf(candidate)
      if (ratio >= args.target) {
        best = candidate
        bestRatio = ratio
        // Step back toward the original (less extreme change).
        if (goLighter) hi = mid
        else lo = mid
      } else {
        if (goLighter) lo = mid
        else hi = mid
      }
    }
    return { best, bestRatio, distance: Math.abs(best.l - hsl.l) }
  }

  // If the user set an explicit bias, respect that direction.
  // Otherwise try both and pick the closer-to-original valid result.
  const chosen =
    args.bias > 0
      ? search(true)
      : args.bias < 0
        ? search(false)
        : pickBetter(search(true), search(false), args.target)

  let best = chosen.best
  const bestRatio = chosen.bestRatio

  // Bias nudge (only when the target is already met).
  if (args.bias !== 0 && bestRatio >= args.target) {
    const nudged = Math.max(0, Math.min(100, best.l + args.bias * 0.15))
    const ratio = ratioOf({ ...best, l: nudged })
    if (ratio >= args.target) best = { ...best, l: nudged }
  }

  const newHex = rgbToHex(hslToRgb(best))
  // `side` is the side being ADJUSTED — assign newHex there, keep the locked side intact.
  return side === "fg"
    ? { fg: newHex, bg: args.bg }
    : { fg: args.fg, bg: newHex }
}

/* 2. CIELAB L* adjustment — same bi-directional strategy as binary-hsl. */
export function fixCielab(args: FixArgs): { fg: string; bg: string } {
  const side = adjusting(args)
  const targetHex = side === "fg" ? args.fg : args.bg
  const lab = rgbToLab(hexToRgb(targetHex))

  const ratioOf = (color: LAB) => {
    const hex = rgbToHex(labToRgb(color))
    return side === "fg"
      ? contrastRatio(hex, args.bg)
      : contrastRatio(args.fg, hex)
  }

  const search = (goLighter: boolean) => {
    let lo = goLighter ? lab.L : 0
    let hi = goLighter ? 100 : lab.L
    let best = { ...lab, L: goLighter ? 100 : 0 }
    let bestRatio = ratioOf(best)
    for (let i = 0; i < 40; i++) {
      const mid = (lo + hi) / 2
      const candidate = { ...lab, L: mid }
      const ratio = ratioOf(candidate)
      if (ratio >= args.target) {
        best = candidate
        bestRatio = ratio
        if (goLighter) hi = mid
        else lo = mid
      } else {
        if (goLighter) lo = mid
        else hi = mid
      }
    }
    return { best, bestRatio, distance: Math.abs(best.L - lab.L) }
  }

  // With a and b kept, L* 0 and 100 clip to tinted colors instead of pure
  // black and white. When lightness alone falls short, hold L* at the extreme
  // and give up only as much chroma as the target needs.
  const desaturate = (goLighter: boolean) => {
    const L = goLighter ? 100 : 0
    let lo = 0
    let hi = 1
    let best: LAB = { L, a: 0, b: 0 }
    let bestRatio = ratioOf(best)
    for (let i = 0; i < 40; i++) {
      const keep = (lo + hi) / 2
      const candidate = { L, a: lab.a * keep, b: lab.b * keep }
      const ratio = ratioOf(candidate)
      if (ratio >= args.target) {
        best = candidate
        bestRatio = ratio
        lo = keep
      } else {
        hi = keep
      }
    }
    return { best, bestRatio, distance: Math.abs(L - lab.L) }
  }

  const solve = (run: typeof search) =>
    args.bias > 0
      ? run(true)
      : args.bias < 0
        ? run(false)
        : pickBetter(run(true), run(false), args.target)

  let chosen = solve(search)
  if (chosen.bestRatio < args.target) {
    chosen = pickBetter(chosen, solve(desaturate), args.target)
  }

  let best = chosen.best

  if (args.bias !== 0) {
    const nudged = Math.max(0, Math.min(100, best.L + args.bias * 0.12))
    const ratio = ratioOf({ ...best, L: nudged })
    if (ratio >= args.target) best = { ...best, L: nudged }
  }

  const newHex = rgbToHex(labToRgb(best))
  return side === "fg"
    ? { fg: newHex, bg: args.bg }
    : { fg: args.fg, bg: newHex }
}

/* 3. Direct Luma — linear interpolation toward black/white.
 * Also tries BOTH anchors and picks the valid one closest to the original. */
export function fixDirectLuma(args: FixArgs): { fg: string; bg: string } {
  const side = adjusting(args)
  const targetHex = side === "fg" ? args.fg : args.bg
  const target = hexToRgb(targetHex)

  const searchToward = (anchor: RGB) => {
    let lo = 0
    let hi = 1
    let best = anchor
    const anchorHex = rgbToHex(anchor)
    let bestRatio =
      side === "fg"
        ? contrastRatio(anchorHex, args.bg)
        : contrastRatio(args.fg, anchorHex)
    let bestT = 1
    for (let i = 0; i < 40; i++) {
      const t = (lo + hi) / 2
      const candidate: RGB = {
        r: target.r + (anchor.r - target.r) * t,
        g: target.g + (anchor.g - target.g) * t,
        b: target.b + (anchor.b - target.b) * t,
      }
      const candHex = rgbToHex(candidate)
      const ratio =
        side === "fg"
          ? contrastRatio(candHex, args.bg)
          : contrastRatio(args.fg, candHex)
      if (ratio >= args.target) {
        best = candidate
        bestRatio = ratio
        bestT = t
        hi = t
      } else {
        lo = t
      }
    }
    return { best, bestRatio, distance: bestT, anchor }
  }

  const white: RGB = { r: 255, g: 255, b: 255 }
  const black: RGB = { r: 0, g: 0, b: 0 }

  const chosen =
    args.bias > 0
      ? searchToward(white)
      : args.bias < 0
        ? searchToward(black)
        : pickBetter(searchToward(white), searchToward(black), args.target)

  let best = chosen.best
  const anchor = chosen.anchor

  if (args.bias !== 0) {
    const extra = (args.bias / 100) * 0.2
    const goLighter = anchor.r === 255
    const candidate: RGB = {
      r:
        best.r +
        (anchor.r - best.r) * Math.max(0, extra) +
        (best.r - (goLighter ? 0 : 255)) * Math.max(0, -extra) * 0.2,
      g:
        best.g +
        (anchor.g - best.g) * Math.max(0, extra) +
        (best.g - (goLighter ? 0 : 255)) * Math.max(0, -extra) * 0.2,
      b:
        best.b +
        (anchor.b - best.b) * Math.max(0, extra) +
        (best.b - (goLighter ? 0 : 255)) * Math.max(0, -extra) * 0.2,
    }
    const candHex = rgbToHex(candidate)
    const ratio =
      side === "fg"
        ? contrastRatio(candHex, args.bg)
        : contrastRatio(args.fg, candHex)
    if (ratio >= args.target) best = candidate
  }

  const newHex = rgbToHex(best)
  return side === "fg"
    ? { fg: newHex, bg: args.bg }
    : { fg: args.fg, bg: newHex }
}

/* 4. Simulated annealing — stochastic search in LAB space */
export function fixAnnealing(args: FixArgs): { fg: string; bg: string } {
  const side = adjusting(args)
  const targetHex = side === "fg" ? args.fg : args.bg
  const startLab = rgbToLab(hexToRgb(targetHex))

  const evalRatio = (lab: LAB) => {
    const hex = rgbToHex(labToRgb(lab))
    return side === "fg"
      ? contrastRatio(hex, args.bg)
      : contrastRatio(args.fg, hex)
  }

  const cost = (lab: LAB) => {
    const r = evalRatio(lab)
    // Penalize distance from original + missing target + bias deviation
    const miss = Math.max(0, args.target - r) * 50
    const dL = lab.L - startLab.L
    const da = lab.a - startLab.a
    const db = lab.b - startLab.b
    const dist = Math.sqrt(dL * dL + da * da + db * db)
    // Bias: want L* to shift in bias direction (positive = lighter)
    const biasTerm =
      args.bias === 0
        ? 0
        : -Math.sign(args.bias) * (lab.L - startLab.L) * (Math.abs(args.bias) / 100) * 2
    return miss + dist * 0.1 + biasTerm
  }

  let current = { ...startLab }
  let currentCost = cost(current)
  let best = { ...current }
  let bestCost = currentCost
  let T = 20
  const steps = 400

  // Deterministic PRNG to keep results stable across renders
  let seed = 1337
  const rand = () => {
    seed = (seed * 9301 + 49297) % 233280
    return seed / 233280
  }

  for (let i = 0; i < steps; i++) {
    const candidate: LAB = {
      L: Math.max(0, Math.min(100, current.L + (rand() - 0.5) * T)),
      a: Math.max(-128, Math.min(128, current.a + (rand() - 0.5) * T * 0.3)),
      b: Math.max(-128, Math.min(128, current.b + (rand() - 0.5) * T * 0.3)),
    }
    const candCost = cost(candidate)
    const delta = candCost - currentCost
    if (delta < 0 || rand() < Math.exp(-delta / T)) {
      current = candidate
      currentCost = candCost
      if (candCost < bestCost && evalRatio(candidate) >= args.target) {
        best = candidate
        bestCost = candCost
      }
    }
    T *= 0.985
  }

  // Fallback: if best still fails, use LAB algo
  if (evalRatio(best) < args.target) {
    return fixCielab(args)
  }

  const newHex = rgbToHex(labToRgb(best))
  return side === "fg"
    ? { fg: newHex, bg: args.bg }
    : { fg: args.fg, bg: newHex }
}

/* ---------- Orchestrator ---------- */

export function runFix(
  algorithm: FixingAlgorithm,
  args: FixArgs,
): { fg: string; bg: string } {
  switch (algorithm) {
    case "binary-hsl":
      return fixBinaryHsl(args)
    case "cielab":
      return fixCielab(args)
    case "direct-luma":
      return fixDirectLuma(args)
    case "annealing":
      return fixAnnealing(args)
  }
}

/* ---------- Manual brightness adjustment ---------- */

// Apply a simple L* shift in LAB. delta = -100..100
export function applyBrightnessShift(hex: string, delta: number): string {
  if (delta === 0) return normalizeHex(hex)
  const lab = rgbToLab(hexToRgb(hex))
  const newL = Math.max(0, Math.min(100, lab.L + delta * 0.5))
  return rgbToHex(labToRgb({ ...lab, L: newL }))
}
