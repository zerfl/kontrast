"use client"

import { AlgorithmPicker } from "@/components/chroma/algorithm-picker"
import { ColorField } from "@/components/chroma/color-field"
import { Comparison } from "@/components/chroma/comparison"
import { Logo } from "@/components/chroma/logo"
import { OutputBar } from "@/components/chroma/output-bar"
import { PreviewPanel } from "@/components/chroma/preview-panel"
import { RatioStage } from "@/components/chroma/ratio-stage"
import { ResultsGrid } from "@/components/chroma/results-grid"
import { TARGETS, TargetPicker } from "@/components/chroma/target-picker"
import { type Diagnosis, PassMark, Verdict } from "@/components/chroma/verdict"
import { Slider } from "@/components/ui/slider"
import { Switch } from "@/components/ui/switch"
import {
  applyBrightnessShift,
  contrastRatio,
  maxPossibleContrast,
  normalizeHex,
  runFix,
} from "@/lib/colorUtils"
import { type PairState, serializePair } from "@/lib/pairParams"
import { cn } from "@/lib/utils"
import { ArrowUpDown } from "lucide-react"
import { useEffect, useMemo, useRef, useState } from "react"

export function PairEditor({ initial }: { initial: PairState }) {
  const [fg, setFg] = useState(initial.fg)
  const [bg, setBg] = useState(initial.bg)
  const [fgLocked, setFgLocked] = useState(initial.locked === "fg")
  const [bgLocked, setBgLocked] = useState(initial.locked === "bg")

  const [targetId, setTargetId] = useState(initial.targetId)
  const [algorithm, setAlgorithm] = useState(initial.algorithm)
  const [autoFix, setAutoFix] = useState(initial.autoFix)
  const [manualAdjustment, setManualAdjustment] = useState(initial.bias)

  const query = serializePair({
    fg,
    bg,
    locked: fgLocked ? "fg" : bgLocked ? "bg" : null,
    targetId,
    algorithm,
    autoFix,
    bias: manualAdjustment,
  })

  // Keep the URL in step with the state, leaving it untouched until the first
  // change. Debounced because browsers limit how often it may be rewritten.
  const urlQuery = useRef(query)
  useEffect(() => {
    if (query === urlQuery.current) return
    const timer = setTimeout(() => {
      urlQuery.current = query
      window.history.replaceState(null, "", `?${query}`)
    }, 200)
    return () => clearTimeout(timer)
  }, [query])

  const targetPreset = TARGETS.find((t) => t.id === targetId)!
  const target = targetPreset.value

  const { fixedFg, fixedBg } = useMemo(() => {
    if (fgLocked && bgLocked) {
      return { fixedFg: fg, fixedBg: bg }
    }

    if (!autoFix) {
      if (manualAdjustment === 0) return { fixedFg: fg, fixedBg: bg }
      if (!fgLocked) {
        return { fixedFg: applyBrightnessShift(fg, manualAdjustment), fixedBg: bg }
      }
      return { fixedFg: fg, fixedBg: applyBrightnessShift(bg, manualAdjustment) }
    }

    const locked = fgLocked ? "fg" : "bg"
    const out = runFix(algorithm, {
      fg,
      bg,
      target,
      locked,
      bias: manualAdjustment,
    })
    return { fixedFg: out.fg, fixedBg: out.bg }
  }, [fg, bg, fgLocked, bgLocked, target, algorithm, autoFix, manualAdjustment])

  const ratio = contrastRatio(fixedFg, fixedBg)
  const inputRatio = contrastRatio(fg, bg)

  // Diagnose *why* auto-fix may have failed to hit the target.
  // This surfaces the underlying problem instead of letting users believe a
  // sub-target output is "fixed".
  const diagnosis = useMemo<Diagnosis | null>(() => {
    // Without auto-fix nobody asked for a fix, so there is nothing to explain.
    if (!autoFix || ratio >= target) return null

    if (fgLocked && bgLocked) {
      return {
        title: "Both colors are locked",
        body: "Auto-fix needs at least one side free to move. Unlock the foreground or background.",
      }
    }

    const lockedSide: "fg" | "bg" = fgLocked ? "fg" : "bg"
    const lockedName = lockedSide === "fg" ? "foreground" : "background"
    const lockedHex = lockedSide === "fg" ? fg : bg
    const ceiling = maxPossibleContrast(lockedHex)

    if (ceiling < target) {
      return {
        title: `No color reaches this target with the ${lockedName} locked`,
        body: `${lockedHex.toUpperCase()} can reach at most ${ceiling.toFixed(2)}:1 against any color, even pure black or white. Unlock the ${lockedName}, change it, or choose a lower target.`,
      }
    }

    return {
      title: "This algorithm fell short of the target",
      body: `The locked color allows up to ${ceiling.toFixed(2)}:1. Try CIELAB L* or Annealing, or move the brightness bias closer to 0.`,
    }
  }, [autoFix, ratio, target, fgLocked, bgLocked, fg, bg])

  const swap = () => {
    setFg(bg)
    setBg(fg)
  }

  const applyOutput = () => {
    setFg(normalizeHex(fixedFg))
    setBg(normalizeHex(fixedBg))
    setManualAdjustment(0)
  }

  const hasChanges =
    fixedFg.toLowerCase() !== fg.toLowerCase() ||
    fixedBg.toLowerCase() !== bg.toLowerCase()

  const pass = ratio >= target

  return (
    <main className="min-h-dvh">
      {/* Sticky, so the live ratio stays visible while adjusting colors. */}
      <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-3 border-b border-foreground bg-background px-4 sm:px-6">
        <div className="flex items-center gap-2 sm:gap-3">
          <Logo className="size-8 shrink-0 border border-foreground" />
          <h1 className="type-wide text-lg leading-none min-[380px]:text-2xl">kontrast</h1>
        </div>
        <a
          href="#preview"
          onClick={(e) => {
            // Without a history entry, going back can't restore an old URL.
            e.preventDefault()
            window.location.replace("#preview")
          }}
          className="flex min-h-11 items-center gap-2 sm:gap-3"
          aria-label={`Contrast ratio ${ratio.toFixed(2)} to 1, ${pass ? "passes" : "fails"} ${targetPreset.label}. Jump to preview`}
        >
          <span
            className="flex size-8 shrink-0 items-center justify-center border max-[379px]:hidden border-foreground text-sm font-bold"
            style={{ color: fixedFg, backgroundColor: fixedBg }}
          >
            Aa
          </span>
          <span className="text-lg font-bold tabular-nums">
            {ratio.toFixed(2)}:1
          </span>
          <PassMark pass={pass} />
        </a>
      </header>

      {/* On phones: result, controls, then details. On desktop the controls
          become a rail beside the other two. */}
      <div className="lg:grid lg:grid-cols-[400px_minmax(0,1fr)] lg:grid-rows-[auto_1fr]">
        <div
          id="preview"
          className="scroll-mt-16 border-foreground lg:col-start-2 lg:border-l"
        >
          <RatioStage fg={fixedFg} bg={fixedBg} ratio={ratio} />
          <Verdict
            ratio={ratio}
            target={targetPreset}
            autoFix={autoFix}
            diagnosis={diagnosis}
            onFix={() => setAutoFix(true)}
          />
        </div>

        <div className="lg:col-start-1 lg:row-span-2 lg:row-start-1">
          <div className="lg:sticky lg:top-16 lg:max-h-[calc(100dvh-4rem)] lg:overflow-y-auto">
            <Panel title="Colors">
              <div className="flex flex-col gap-3">
                <ColorField
                  label="Foreground"
                  value={fg}
                  displayValue={fixedFg}
                  locked={fgLocked}
                  onChange={(hex) => setFg(hex)}
                  onToggleLock={() => {
                    const next = !fgLocked
                    setFgLocked(next)
                    if (next) setBgLocked(false)
                  }}
                />
                <ColorField
                  label="Background"
                  value={bg}
                  displayValue={fixedBg}
                  locked={bgLocked}
                  onChange={(hex) => setBg(hex)}
                  onToggleLock={() => {
                    const next = !bgLocked
                    setBgLocked(next)
                    if (next) setFgLocked(false)
                  }}
                />
              </div>
              <div className="mt-3 grid grid-cols-[auto_1fr] gap-3">
                <button type="button" onClick={swap} className={BUTTON}>
                  <ArrowUpDown aria-hidden className="size-4" />
                  Swap
                </button>
                {/* Disabled rather than hidden, to keep the height stable. */}
                <button
                  type="button"
                  onClick={applyOutput}
                  disabled={!hasChanges}
                  className={BUTTON}
                >
                  Use output as input
                </button>
              </div>
            </Panel>

            <Panel title="Target">
              <TargetPicker value={targetId} onChange={setTargetId} />
            </Panel>

            <Panel
              title="Auto-fix"
              action={
                <Switch
                  checked={autoFix}
                  onCheckedChange={setAutoFix}
                  aria-label="Auto-fix"
                />
              }
            >
              <AlgorithmPicker
                value={algorithm}
                onChange={setAlgorithm}
                disabled={!autoFix}
              />
            </Panel>

            <Panel
              title="Brightness"
              action={
                <span className="flex items-center gap-3 text-sm">
                  <button
                    type="button"
                    onClick={() => setManualAdjustment(0)}
                    className={cn(
                      "-my-2 min-h-11 px-2 underline underline-offset-4",
                      manualAdjustment === 0 && "invisible",
                    )}
                  >
                    Reset
                  </button>
                  <span className="font-bold tabular-nums">
                    {manualAdjustment > 0 ? "+" : ""}
                    {manualAdjustment}
                  </span>
                </span>
              }
            >
              <Slider
                value={[manualAdjustment]}
                onValueChange={(v) => setManualAdjustment(v[0])}
                min={-100}
                max={100}
                step={1}
                aria-label="Brightness"
              />
              <div className="mt-1 flex justify-between text-[13px] text-muted-foreground">
                <span>Darker</span>
                <span>{autoFix ? "Biases auto-fix" : "Shifts the unlocked color"}</span>
                <span>Lighter</span>
              </div>
            </Panel>
          </div>
        </div>

        <div className="@container border-foreground max-lg:border-t lg:col-start-2 lg:border-l">
          <OutputBar fg={fixedFg} bg={fixedBg} query={query} />
          <PreviewPanel fg={fixedFg} bg={fixedBg} />
          <div className="border-y border-foreground">
            <ResultsGrid ratio={ratio} />
            <Comparison
              input={{ fg, bg, ratio: inputRatio }}
              output={{ fg: fixedFg, bg: fixedBg, ratio }}
            />
          </div>
        </div>
      </div>
    </main>
  )
}

const BUTTON =
  "flex h-11 items-center justify-center gap-2 border border-input px-4 text-sm font-semibold enabled:hover:bg-muted disabled:border-border disabled:text-muted-foreground"

function Panel({
  title,
  action,
  children,
}: {
  title: string
  action?: React.ReactNode
  children: React.ReactNode
}) {
  return (
    <section className="border-foreground px-4 py-4 not-last:border-b sm:px-6">
      <header className="mb-3 flex min-h-6 items-center justify-between gap-2">
        <h2 className="text-base font-bold">{title}</h2>
        {action}
      </header>
      {children}
    </section>
  )
}
