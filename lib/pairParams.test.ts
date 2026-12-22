import { describe, expect, it } from "vitest"

import { FIXING_ALGORITHMS } from "./colorUtils"
import {
  DEFAULT_PAIR,
  type PairState,
  parsePairParams,
  serializePair,
  TARGET_IDS,
} from "./pairParams"

const roundTrip = (state: PairState) =>
  parsePairParams(Object.fromEntries(new URLSearchParams(serializePair(state))))

describe("serializePair", () => {
  it("writes every setting", () => {
    expect(serializePair({ ...DEFAULT_PAIR, autoFix: true, bias: -12 })).toBe(
      "fg=95c11f&bg=e2e4dd&lock=fg&target=aa&algorithm=cielab&fix=1&bias=-12",
    )
  })

  it("survives a round trip for every option", () => {
    for (const targetId of TARGET_IDS) {
      for (const algorithm of FIXING_ALGORITHMS) {
        for (const locked of ["fg", "bg"] as const) {
          for (const bias of [-100, 0, 100]) {
            const state: PairState = {
              fg: "#012abc",
              bg: "#ffffff",
              locked,
              targetId,
              algorithm,
              autoFix: bias !== 0,
              bias,
            }
            expect(roundTrip(state)).toEqual(state)
          }
        }
      }
    }
  })
})

describe("parsePairParams", () => {
  it("uses the defaults without parameters", () => {
    expect(parsePairParams({})).toEqual(DEFAULT_PAIR)
  })

  it.each([
    ["fg", "red"],
    ["bg", "12345"],
    ["lock", "both"],
    ["lock", "constructor"],
    ["target", "4.5"],
    ["algorithm", "magic"],
    ["fix", "yes"],
    ["bias", "101"],
    ["bias", "1.5"],
    ["bias", ""],
  ])("falls back to the default for %s=%s", (name, value) => {
    expect(parsePairParams({ [name]: value })).toEqual(DEFAULT_PAIR)
  })

  it("keeps valid parameters next to invalid ones", () => {
    expect(parsePairParams({ fg: "nope", bg: "#FFF", bias: "7" })).toEqual({
      ...DEFAULT_PAIR,
      bg: "#ffffff",
      bias: 7,
    })
  })

  it("reads old links without a lock as keeping the background", () => {
    expect(parsePairParams({ lock: "none" }).locked).toBe("bg")
  })

  it("takes the first of repeated parameters", () => {
    expect(parsePairParams({ fg: ["000000", "ffffff"] }).fg).toBe("#000000")
  })
})
