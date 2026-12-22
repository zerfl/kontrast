import { describe, expect, it } from "vitest"

import {
  contrastRatio,
  type FixingAlgorithm,
  hexToRgb,
  maxPossibleContrast,
  normalizeHex,
  parseHex,
  rgbToHex,
  runFix,
} from "./colorUtils"

describe("contrastRatio", () => {
  it.each([
    ["#000000", "#ffffff", 21],
    ["#ffffff", "#ffffff", 1],
    ["#767676", "#ffffff", 4.54],
    ["#777777", "#ffffff", 4.48],
    ["#ff0000", "#ffffff", 4.0],
    ["#0000ff", "#ffffff", 8.59],
  ])("%s on %s is %f:1", (a, b, expected) => {
    expect(contrastRatio(a, b)).toBeCloseTo(expected, 2)
    expect(contrastRatio(b, a)).toBe(contrastRatio(a, b))
  })
})

describe("maxPossibleContrast", () => {
  it.each(["#000000", "#ffffff", "#777777", "#95c11f"])(
    "is the better of black and white for %s",
    (hex) => {
      expect(maxPossibleContrast(hex)).toBeCloseTo(
        Math.max(contrastRatio(hex, "#000000"), contrastRatio(hex, "#ffffff")),
        10,
      )
    },
  )
})

describe("parseHex", () => {
  it.each([
    ["ff3366", "#ff3366"],
    ["#FF3366", "#ff3366"],
    ["abc", "#aabbcc"],
    ["#F0A", "#ff00aa"],
  ])("accepts %s", (input, expected) => {
    expect(parseHex(input)).toBe(expected)
  })

  it.each(["", "#", "ff", "ff33", "ff336", "ff3366aa", "red", "ff33gg"])(
    'rejects "%s"',
    (input) => {
      expect(parseHex(input)).toBeNull()
      expect(normalizeHex(input)).toBe("#000000")
    },
  )
})

describe("hex conversion", () => {
  it.each([
    ["#abc", "#aabbcc"],
    ["FF3366", "#ff3366"],
    ["  #Ff3366 ", "#ff3366"],
    ["#12345", "#000000"],
    ["nothex", "#000000"],
  ])("normalizes %j to %s", (input, expected) => {
    expect(normalizeHex(input)).toBe(expected)
  })

  it("converts hex to RGB and back", () => {
    expect(hexToRgb("#ff3366")).toEqual({ r: 255, g: 51, b: 102 })
    expect(rgbToHex({ r: 255, g: 51, b: 102 })).toBe("#ff3366")
    for (const hex of ["#000000", "#ffffff", "#010203", "#95c11f"]) {
      expect(rgbToHex(hexToRgb(hex))).toBe(hex)
    }
  })

  it("clamps and rounds out-of-range channels", () => {
    expect(rgbToHex({ r: -5, g: 300, b: 15.6 })).toBe("#00ff10")
  })
})

describe("fixing algorithms with bias 0", () => {
  const algorithms: FixingAlgorithm[] = [
    "binary-hsl",
    "cielab",
    "direct-luma",
    "annealing",
  ]
  const targets = [3, 4.5, 7]
  const sides = ["fg", "bg"] as const

  // Every pair from a coarse RGB grid, plus pairs that used to miss the target.
  const levels = ["00", "80", "ff"]
  const grid = levels.flatMap((r) =>
    levels.flatMap((g) => levels.map((b) => `#${r}${g}${b}`)),
  )
  const pairs = [
    ["#95c11f", "#e2e4dd"],
    ["#1298df", "#e57d2c"],
    ["#d5b8c3", "#d63b24"],
    ...grid.flatMap((fg) => grid.map((bg) => [fg, bg])),
  ]

  describe.each(algorithms)("%s", (algorithm) => {
    it("reaches every reachable target and keeps the locked color", () => {
      const misses: string[] = []
      const changed: string[] = []
      for (const [fg, bg] of pairs) {
        for (const locked of sides) {
          const lockedHex = locked === "fg" ? fg : bg
          for (const target of targets) {
            const out = runFix(algorithm, { fg, bg, target, locked, bias: 0 })
            const label = `${fg}/${bg} lock ${locked} target ${target}`
            if (out[locked] !== lockedHex) changed.push(label)
            const reachable = maxPossibleContrast(lockedHex) >= target
            if (reachable && contrastRatio(out.fg, out.bg) < target) {
              misses.push(label)
            }
          }
        }
      }
      expect(changed).toEqual([])
      expect(misses).toEqual([])
    }, 30_000)

    it("gets as close as possible when the target is unreachable", () => {
      // Black is the best partner here, at about 5.01:1.
      const locked = "#808000"
      const max = maxPossibleContrast(locked)
      expect(max).toBeLessThan(7)
      const out = runFix(algorithm, {
        fg: "#3366cc",
        bg: locked,
        target: 7,
        locked: "bg",
        bias: 0,
      })
      expect(contrastRatio(out.fg, out.bg)).toBeCloseTo(max, 5)
    })
  })
})
