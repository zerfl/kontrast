"use client"

import { AlgorithmPicker } from "@/components/chroma/algorithm-picker"
import { ColorField } from "@/components/chroma/color-field"
import { Logo } from "@/components/chroma/logo"
import { OutputBar } from "@/components/chroma/output-bar"
import { PreviewPanel } from "@/components/chroma/preview-panel"
import { RatioStage } from "@/components/chroma/ratio-stage"
import { TARGETS, TargetPicker } from "@/components/chroma/target-picker"
import { type Diagnosis, PassMark, Verdict } from "@/components/chroma/verdict"
import { Slider } from "@/components/ui/slider"
import {
  applyBrightnessShift,
  contrastRatio,
  maxPossibleContrast,
  normalizeHex,
  runFix,
} from "@/lib/colorUtils"
import { DEFAULT_PAIR, type PairState, serializePair } from "@/lib/pairParams"
import { cn } from "@/lib/utils"
import { ArrowUpDown, ChevronDown } from "lucide-react"
import { useEffect, useMemo, useRef, useState } from "react"

export function PairEditor({ initial }: { initial: PairState }) {
  const [fg, setFg] = useState(initial.fg)
  const [bg, setBg] = useState(initial.bg)
  const [locked, setLocked] = useState(initial.locked)

  const [targetId, setTargetId] = useState(initial.targetId)
  const [algorithm, setAlgorithm] = useState(initial.algorithm)
  const [autoFix, setAutoFix] = useState(initial.autoFix)
  const [manualAdjustment, setManualAdjustment] = useState(initial.bias)

  // Start open when a link uses these settings.
  const [fineTuneOpen, setFineTuneOpen] = useState(
    initial.bias !== 0 || initial.algorithm !== DEFAULT_PAIR.algorithm,
  )

  const query = serializePair({
    fg,
    bg,
    locked,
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
    if (!autoFix) {
      if (manualAdjustment === 0) return { fixedFg: fg, fixedBg: bg }
      if (locked === "bg") {
        return { fixedFg: applyBrightnessShift(fg, manualAdjustment), fixedBg: bg }
      }
      return { fixedFg: fg, fixedBg: applyBrightnessShift(bg, manualAdjustment) }
    }

    const out = runFix(algorithm, {
      fg,
      bg,
      target,
      locked,
      bias: manualAdjustment,
    })
    return { fixedFg: out.fg, fixedBg: out.bg }
  }, [fg, bg, locked, target, algorithm, autoFix, manualAdjustment])

  const ratio = contrastRatio(fixedFg, fixedBg)
  const inputRatio = contrastRatio(fg, bg)

  // Diagnose *why* auto-fix may have failed to hit the target.
  // This surfaces the underlying problem instead of letting users believe a
  // sub-target output is "fixed".
  const diagnosis = useMemo<Diagnosis | null>(() => {
    // Without auto-fix nobody asked for a fix, so there is nothing to explain.
    if (!autoFix || ratio >= target) return null

    const keptName = locked === "fg" ? "foreground" : "background"
    const changedName = locked === "fg" ? "background" : "foreground"
    const lockedHex = locked === "fg" ? fg : bg
    const ceiling = maxPossibleContrast(lockedHex)

    if (ceiling < target) {
      return {
        title: `No ${changedName} is far enough from ${lockedHex.toUpperCase()}`,
        body: `The best possible is ${ceiling.toFixed(2)}:1, even with pure black or white. Keep the ${changedName} instead, change the ${keptName}, or choose a lower target.`,
      }
    }

    return {
      title: "This fix fell short of the target",
      body: `Up to ${ceiling.toFixed(2)}:1 is possible. Under Fine-tune, move the brightness closer to 0 or try another method.`,
    }
  }, [autoFix, ratio, target, locked, fg, bg])

  const swap = () => {
    setFg(bg)
    setBg(fg)
    // Keep protecting the same color, which now has the other role.
    setLocked(locked === "fg" ? "bg" : "fg")
  }

  const undo = () => {
    setAutoFix(false)
    setManualAdjustment(0)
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
        <p className="hidden text-base text-muted-foreground lg:mr-auto lg:ml-6 lg:block">
          {TAGLINE}
        </p>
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

      <p className="border-b border-foreground px-4 py-2.5 text-[15px] sm:px-6 lg:hidden">
        {TAGLINE}
      </p>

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
            previousRatio={hasChanges ? inputRatio : null}
            autoFix={autoFix}
            diagnosis={diagnosis}
            onFix={() => setAutoFix(true)}
            onUndo={undo}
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
                  kept={locked === "fg"}
                  onChange={(hex) => setFg(hex)}
                  onKeep={() => setLocked("fg")}
                />
                <ColorField
                  label="Background"
                  value={bg}
                  displayValue={fixedBg}
                  kept={locked === "bg"}
                  onChange={(hex) => setBg(hex)}
                  onKeep={() => setLocked("bg")}
                />
              </div>
              <p className="mt-2 text-[13px] text-muted-foreground">
                A fix keeps the {locked === "fg" ? "foreground" : "background"}{" "}
                and changes the {locked === "fg" ? "background" : "foreground"}.
              </p>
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
                  Use result as new colors
                </button>
              </div>
            </Panel>

            <Panel title="Target">
              <TargetPicker
                value={targetId}
                ratio={ratio}
                onChange={setTargetId}
              />
            </Panel>

            <Panel title="Copy">
              <OutputBar fg={fixedFg} bg={fixedBg} query={query} />
            </Panel>

            <details
              className="group border-foreground lg:border-b"
              open={fineTuneOpen}
              onToggle={(e) => setFineTuneOpen(e.currentTarget.open)}
            >
              <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between px-4 text-base font-bold hover:bg-muted focus-visible:-outline-offset-2 sm:px-6 [&::-webkit-details-marker]:hidden">
                Fine-tune
                <ChevronDown
                  aria-hidden
                  className="size-5 group-open:rotate-180"
                />
              </summary>
              <div className="px-4 pt-1 pb-4 sm:px-6">
                <div className="flex min-h-7 items-center justify-between text-sm">
                  <h3 className="font-semibold">Brightness</h3>
                  <span className="flex items-center gap-3">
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
                </div>
                <Slider
                  value={[manualAdjustment]}
                  onValueChange={(v) => setManualAdjustment(v[0])}
                  min={-100}
                  max={100}
                  step={1}
                  aria-label="Brightness"
                />
                <div className="mt-1 mb-5 flex justify-between text-[13px] text-muted-foreground">
                  <span>Darker</span>
                  <span>Lighter</span>
                </div>
                <AlgorithmPicker
                  value={algorithm}
                  onChange={(next) => {
                    // Choosing a method is asking for a fix.
                    setAlgorithm(next)
                    setAutoFix(true)
                  }}
                />
              </div>
            </details>
          </div>
        </div>

        <div className="@container border-foreground max-lg:border-t lg:col-start-2 lg:border-l">
          <PreviewPanel fg={fixedFg} bg={fixedBg} />
        </div>
      </div>
    </main>
  )
}

const TAGLINE = "Check the contrast of two colors and fix it."

const BUTTON =
  "flex h-11 items-center justify-center gap-2 border border-input px-4 text-sm font-semibold enabled:hover:bg-muted disabled:border-border disabled:text-muted-foreground"

function Panel({
  title,
  children,
}: {
  title: string
  children: React.ReactNode
}) {
  return (
    <section className="border-b border-foreground px-4 py-4 sm:px-6">
      <h2 className="mb-3 text-base font-bold">{title}</h2>
      {children}
    </section>
  )
}
