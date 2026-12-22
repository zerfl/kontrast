// Reads and writes everything needed to reproduce an output as URL parameters.

import {
  FIXING_ALGORITHMS,
  type FixingAlgorithm,
  type FixTarget,
  parseHex,
} from "./colorUtils"

export const TARGET_IDS = ["AA-LG", "AA", "AAA-LG", "AAA"] as const
export type TargetId = (typeof TARGET_IDS)[number]

export type PairState = {
  fg: string
  bg: string
  /** The color a fix keeps; the other one changes. */
  locked: FixTarget
  targetId: TargetId
  algorithm: FixingAlgorithm
  autoFix: boolean
  bias: number // -100 (darker) .. +100 (lighter)
}

export const DEFAULT_PAIR: PairState = {
  fg: "#95c11f",
  bg: "#e2e4dd",
  locked: "fg",
  targetId: "AA",
  algorithm: "cielab",
  autoFix: false,
  bias: 0,
}

const LOCKS: Record<string, PairState["locked"]> = {
  fg: "fg",
  bg: "bg",
  none: "bg", // links from when neither had to be locked; the foreground changed
}

function parseBias(value: string): number | null {
  if (!/^-?\d{1,3}$/.test(value)) return null
  const bias = Number(value)
  return Math.abs(bias) <= 100 ? bias : null
}

/** Missing or invalid parameters fall back to their default one by one. */
export function parsePairParams(
  params: Record<string, string | string[] | undefined>,
): PairState {
  const get = (name: string) => {
    const value = params[name]
    return (Array.isArray(value) ? value[0] : value) ?? ""
  }

  const lock = get("lock")
  const target = get("target").toUpperCase()
  const algorithm = get("algorithm")

  return {
    fg: parseHex(get("fg")) ?? DEFAULT_PAIR.fg,
    bg: parseHex(get("bg")) ?? DEFAULT_PAIR.bg,
    locked: Object.hasOwn(LOCKS, lock) ? LOCKS[lock] : DEFAULT_PAIR.locked,
    targetId: TARGET_IDS.find((id) => id === target) ?? DEFAULT_PAIR.targetId,
    algorithm:
      FIXING_ALGORITHMS.find((id) => id === algorithm) ??
      DEFAULT_PAIR.algorithm,
    autoFix: get("fix") === "1",
    bias: parseBias(get("bias")) ?? DEFAULT_PAIR.bias,
  }
}

/** Writes every parameter, so links keep working if a default changes. */
export function serializePair(state: PairState): string {
  return new URLSearchParams({
    fg: state.fg.slice(1),
    bg: state.bg.slice(1),
    lock: state.locked,
    target: state.targetId.toLowerCase(),
    algorithm: state.algorithm,
    fix: state.autoFix ? "1" : "0",
    bias: String(state.bias),
  }).toString()
}
