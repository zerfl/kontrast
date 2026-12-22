"use client"

import { AlgorithmPicker } from "@/components/chroma/algorithm-picker"
import { ColorField } from "@/components/chroma/color-field"
import { OutputBar } from "@/components/chroma/output-bar"
import { PreviewPanel } from "@/components/chroma/preview-panel"
import { ResultsGrid } from "@/components/chroma/results-grid"
import { Slider } from "@/components/ui/slider"
import { Switch } from "@/components/ui/switch"
import {
  applyBrightnessShift,
  contrastRatio,
  maxPossibleContrast,
  normalizeHex,
  runFix,
} from "@/lib/colorUtils"
import { type PairState, serializePair, type TargetId } from "@/lib/pairParams"
import { cn } from "@/lib/utils"
import { AlertTriangle, ArrowLeftRight, CheckCircle2, Zap } from "lucide-react"
import { useEffect, useMemo, useRef, useState } from "react"

type TargetPreset = {
  id: TargetId
  label: string
  value: number
  desc: string
}

const TARGETS: TargetPreset[] = [
  { id: "AA-LG", label: "AA · Large", value: 3, desc: "≥ 3.0" },
  { id: "AA", label: "AA", value: 4.5, desc: "≥ 4.5" },
  { id: "AAA-LG", label: "AAA · Large", value: 4.5, desc: "≥ 4.5" },
  { id: "AAA", label: "AAA", value: 7, desc: "≥ 7.0" },
]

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

  const target = TARGETS.find((t) => t.id === targetId)!.value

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
  const diagnosis = useMemo<
    | { level: "ok" }
    | { level: "idle" }
    | { level: "info"; title: string; body: string }
    | { level: "warn"; title: string; body: string }
    | { level: "error"; title: string; body: string }
  >(() => {
    // Only diagnose when auto-fix is engaged; otherwise the user isn't asking
    // for a fix and a sub-target input ratio is expected.
    if (!autoFix) return { level: "idle" }
    if (ratio >= target) return { level: "ok" }

    if (fgLocked && bgLocked) {
      return {
        level: "error",
        title: "Both colors are locked",
        body: "Auto-fix needs at least one side free to move. Unlock FG or BG to let the algorithm adjust it.",
      }
    }

    const lockedSide: "fg" | "bg" = fgLocked ? "fg" : "bg"
    const lockedHex = lockedSide === "fg" ? fg : bg
    const ceiling = maxPossibleContrast(lockedHex)

    if (ceiling < target) {
      return {
        level: "error",
        title: `Target is mathematically impossible with locked ${lockedSide.toUpperCase()}`,
        body: `${lockedHex.toUpperCase()} can reach at most ${ceiling.toFixed(2)}:1 against any color (even pure black or white). Unlock ${lockedSide.toUpperCase()} or pick a different base color to hit ${target.toFixed(1)}:1.`,
      }
    }

    return {
      level: "warn",
      title: "Algorithm fell short of target",
      body: `The current algorithm couldn't reach ${target.toFixed(1)}:1 even though the locked color allows up to ${ceiling.toFixed(2)}:1. Try a different algorithm (LAB or Annealing usually find solutions HSL can't) or unlock both sides.`,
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

  return (
    <main className="min-h-dvh bg-background text-foreground">
      {/* Sticky on mobile so the live ratio stays visible while adjusting colors.
          On lg+ the layout is side-by-side so stickiness is unnecessary. */}
      <header className="sticky top-0 z-20 border-b border-border bg-background/90 backdrop-blur supports-[backdrop-filter]:bg-background/75 lg:static lg:bg-background lg:backdrop-blur-0">
        <div className="mx-auto flex max-w-[1400px] items-center justify-between gap-3 px-4 py-3 sm:px-6 sm:py-4">
          <div className="flex min-w-0 items-center gap-2 sm:gap-3">
            {/* Wordmark: lowercase "kontrast" set in the serif for a
                distinctive, editorial dev-tool feel (cf. zeit, zod, zustand).
                The green square carries the brand color without needing a
                full logo mark. */}
            <div
              aria-hidden
              className="h-5 w-5 shrink-0 rounded-sm bg-primary"
            />
            <h1 className="flex min-w-0 items-baseline gap-1.5 truncate">
              <span className="font-serif text-2xl leading-none tracking-tight text-foreground sm:text-[1.75rem]">
                kontrast
              </span>
              <span className="font-mono text-xs leading-none text-muted-foreground">
                .dev
              </span>
            </h1>
          </div>
          {/* Tapping the ratio on mobile jumps to the preview anchor. */}
          <a
            href="#preview"
            onClick={(e) => {
              // Without a history entry, going back can't restore an old URL.
              e.preventDefault()
              window.location.replace("#preview")
            }}
            className="flex shrink-0 items-center gap-2 text-xs text-muted-foreground transition-colors hover:text-foreground sm:gap-3"
            aria-label="Jump to preview"
          >
            <span className="hidden sm:inline">
              Input {inputRatio.toFixed(2)}:1
            </span>
            <span className="hidden h-3 w-px bg-border sm:block" />
            <span
              className={cn(
                "font-medium tabular-nums",
                ratio >= target ? "text-primary" : "text-destructive",
              )}
            >
              <span className="hidden sm:inline">Output </span>
              {ratio.toFixed(2)}:1
            </span>
          </a>
        </div>
      </header>

      <section className="mx-auto max-w-[1400px] px-4 py-5 sm:px-6 sm:py-6">
        <div className="grid gap-5 sm:gap-6 lg:grid-cols-[minmax(340px,400px)_1fr]">
          {/* LEFT: Controls */}
          <div className="flex flex-col gap-4">
            <Panel
              title="Color pair"
              action={
                <button
                  type="button"
                  onClick={swap}
                  className="flex h-7 items-center gap-1.5 rounded-sm border border-border bg-card px-2 text-xs text-muted-foreground transition-colors hover:text-foreground"
                  aria-label="Swap foreground and background"
                >
                  <ArrowLeftRight className="h-3 w-3" />
                  Swap
                </button>
              }
            >
              <div className="flex flex-col gap-3">
                <ColorField
                  label="Foreground"
                  role="FG"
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
                  role="BG"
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
              {/* Always render so the panel height stays stable. When there
                  are no output changes the button is disabled + muted so
                  the affordance is still discoverable without layout shift. */}
              <div className="mt-3 flex items-center justify-end">
                <button
                  type="button"
                  onClick={applyOutput}
                  disabled={!hasChanges}
                  aria-disabled={!hasChanges}
                  className={cn(
                    "flex items-center gap-1.5 rounded-sm px-2.5 py-1 text-xs transition-colors",
                    hasChanges
                      ? "bg-muted text-foreground hover:bg-accent"
                      : "cursor-not-allowed bg-muted/40 text-muted-foreground/60",
                  )}
                >
                  <Zap className="h-3 w-3" />
                  Apply output as input
                </button>
              </div>
            </Panel>

            <Panel title="WCAG target">
              <div className="grid grid-cols-2 gap-2">
                {TARGETS.map((t) => {
                  const active = targetId === t.id
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setTargetId(t.id)}
                      aria-pressed={active}
                      className={cn(
                        "flex flex-col items-start gap-0.5 rounded-md border p-2.5 text-left transition-colors",
                        active
                          ? "border-primary bg-primary/5"
                          : "border-border bg-card hover:border-foreground/40",
                      )}
                    >
                      <span className="text-xs font-medium">{t.label}</span>
                      <span className="font-mono text-[10px] text-muted-foreground">
                        {t.desc}
                      </span>
                    </button>
                  )
                })}
              </div>
            </Panel>

            <Panel
              title="Algorithm"
              action={
                <label className="flex items-center gap-2 text-xs text-muted-foreground">
                  <span>Auto-fix</span>
                  <Switch
                    checked={autoFix}
                    onCheckedChange={setAutoFix}
                    aria-label="Enable auto-fix"
                  />
                </label>
              }
            >
              <AlgorithmPicker
                value={algorithm}
                onChange={setAlgorithm}
                disabled={!autoFix}
              />
            </Panel>

            <Panel
              title="Brightness bias"
              subtitle={autoFix ? "Biases auto-fix" : "Manual L* shift"}
            >
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>Darker</span>
                <span
                  className={cn(
                    "rounded-sm px-1.5 py-0.5 font-mono tabular-nums",
                    manualAdjustment === 0
                      ? "text-muted-foreground"
                      : "bg-primary text-primary-foreground",
                  )}
                >
                  {manualAdjustment > 0 ? "+" : ""}
                  {manualAdjustment}
                </span>
                <span>Lighter</span>
              </div>
              <div className="mt-2 px-0.5">
                <Slider
                  value={[manualAdjustment]}
                  onValueChange={(v) => setManualAdjustment(v[0])}
                  min={-100}
                  max={100}
                  step={1}
                  aria-label="Brightness bias"
                />
              </div>
              {/* Always render to reserve the row — otherwise dragging the
                  slider makes this row materialize and pushes the preview
                  below it out from under the cursor on narrow viewports. */}
              <div
                className={cn(
                  "mt-2 flex justify-end transition-opacity duration-150",
                  manualAdjustment !== 0
                    ? "opacity-100"
                    : "invisible opacity-0",
                )}
                aria-hidden={manualAdjustment === 0}
              >
                <button
                  type="button"
                  onClick={() => setManualAdjustment(0)}
                  className="text-xs text-muted-foreground transition-colors hover:text-foreground"
                >
                  Reset
                </button>
              </div>
            </Panel>
          </div>

          {/* RIGHT: Preview-first layout. The browser chrome + address bar
              with query string makes a section header redundant. */}
          <div
            id="preview"
            className="flex scroll-mt-16 flex-col gap-4 lg:scroll-mt-0"
          >
            <PreviewPanel
              fg={fixedFg}
              bg={fixedBg}
              ratio={ratio}
              targetRatio={target}
            />

            <OutputBar fg={fixedFg} bg={fixedBg} query={query} />

            <DiagnosisBanner diagnosis={diagnosis} />

            <div className="grid gap-4 lg:grid-cols-[1fr_1.2fr]">
              <ResultsGrid ratio={ratio} targetRatio={target} />

              {/* Drops "Target" (already chosen in the left panel) and
                  "Status" (Results Grid already shows pass/fail with detail).
                  The ratios pair directly under the hex values for a cleaner
                  before→after read. */}
              <div className="rounded-md border border-border bg-card">
                <div className="border-b border-border px-4 py-2.5 text-xs font-medium">
                  Diagnostics
                </div>
                <dl className="grid grid-cols-[auto_1fr_1fr] gap-x-4 gap-y-2 p-4 text-xs">
                  <div className="text-[10px] uppercase tracking-wider text-muted-foreground" />
                  <div className="text-[10px] uppercase tracking-wider text-muted-foreground">
                    Foreground
                  </div>
                  <div className="text-[10px] uppercase tracking-wider text-muted-foreground">
                    Background
                  </div>

                  <div className="self-center text-[10px] uppercase tracking-wider text-muted-foreground">
                    Input
                  </div>
                  <div className="font-mono tabular-nums">
                    {fg.toUpperCase()}
                  </div>
                  <div className="font-mono tabular-nums">
                    {bg.toUpperCase()}
                  </div>

                  <div className="self-center text-[10px] uppercase tracking-wider text-muted-foreground">
                    Output
                  </div>
                  <div
                    className={cn(
                      "font-mono tabular-nums",
                      fixedFg.toLowerCase() !== fg.toLowerCase()
                        ? "text-primary"
                        : "text-foreground",
                    )}
                  >
                    {fixedFg.toUpperCase()}
                  </div>
                  <div
                    className={cn(
                      "font-mono tabular-nums",
                      fixedBg.toLowerCase() !== bg.toLowerCase()
                        ? "text-primary"
                        : "text-foreground",
                    )}
                  >
                    {fixedBg.toUpperCase()}
                  </div>

                  <div className="col-span-3 mt-1 border-t border-border" />

                  <div className="self-center text-[10px] uppercase tracking-wider text-muted-foreground">
                    Ratio
                  </div>
                  <div className="font-mono tabular-nums text-muted-foreground">
                    {inputRatio.toFixed(2)}:1
                  </div>
                  <div
                    className={cn(
                      "font-mono tabular-nums",
                      ratio >= target ? "text-primary" : "text-destructive",
                    )}
                  >
                    {ratio.toFixed(2)}:1
                  </div>
                </dl>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  )
}

function Panel({
  title,
  subtitle,
  action,
  children,
}: {
  title: string
  subtitle?: string
  action?: React.ReactNode
  children: React.ReactNode
}) {
  return (
    <section className="rounded-md border border-border bg-card/50">
      <header className="flex items-center justify-between gap-2 border-b border-border px-4 py-2.5">
        <div className="flex items-baseline gap-2">
          <h2 className="text-xs font-medium">{title}</h2>
          {subtitle ? (
            <span className="text-xs text-muted-foreground">{subtitle}</span>
          ) : null}
        </div>
        {action}
      </header>
      <div className="p-4">{children}</div>
    </section>
  )
}

function DiagnosisBanner({
  diagnosis,
}: {
  diagnosis:
    | { level: "ok" }
    | { level: "idle" }
    | { level: "info"; title: string; body: string }
    | { level: "warn"; title: string; body: string }
    | { level: "error"; title: string; body: string }
}) {
  if (diagnosis.level === "idle") return null

  if (diagnosis.level === "ok") {
    return (
      <div
        role="status"
        className="flex items-center gap-2 rounded-md border border-primary/30 bg-primary/5 px-3 py-2 text-xs text-primary"
      >
        <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
        <span>Auto-fix succeeded. Output meets the WCAG target.</span>
      </div>
    )
  }

  const isError = diagnosis.level === "error"
  return (
    <div
      role="alert"
      className={cn(
        "flex gap-2.5 rounded-md border px-3 py-2.5",
        isError
          ? "border-destructive/40 bg-destructive/10 text-destructive"
          : "border-amber-500/40 bg-amber-500/10 text-amber-200",
      )}
    >
      <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
      <div className="flex flex-col gap-0.5">
        <p className="text-xs font-medium">{diagnosis.title}</p>
        <p className="text-xs opacity-90">{diagnosis.body}</p>
      </div>
    </div>
  )
}

