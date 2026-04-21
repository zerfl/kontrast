"use client"

import { Check, X } from "lucide-react"
import { cn } from "@/lib/utils"

type Props = {
  ratio: number
  targetRatio: number
}

type Row = {
  label: string
  sub: string
  threshold: number
}

const ROWS: Row[] = [
  { label: "AA", sub: "Normal text · ≥ 4.5", threshold: 4.5 },
  { label: "AA", sub: "Large text · ≥ 3.0", threshold: 3.0 },
  { label: "AAA", sub: "Normal text · ≥ 7.0", threshold: 7.0 },
  { label: "AAA", sub: "Large text · ≥ 4.5", threshold: 4.5 },
]

export function ResultsGrid({ ratio, targetRatio }: Props) {
  const meetsTarget = ratio >= targetRatio

  return (
    <div className="rounded-md border border-border bg-card">
      {/* Ratio headline */}
      <div className="flex items-end justify-between gap-4 border-b border-border p-4">
        <div>
          <div className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
            Contrast Ratio
          </div>
          <div className="mt-1 flex items-baseline gap-2">
            <span className="font-serif text-5xl leading-none tracking-tight">
              {ratio.toFixed(2)}
            </span>
            <span className="font-mono text-xs text-muted-foreground">:1</span>
          </div>
        </div>
        <div
          className={cn(
            "flex items-center gap-1.5 rounded-sm px-2 py-1 font-mono text-[10px] uppercase tracking-widest",
            meetsTarget
              ? "bg-primary text-primary-foreground"
              : "bg-destructive/20 text-destructive",
          )}
        >
          {meetsTarget ? (
            <Check className="h-3 w-3" />
          ) : (
            <X className="h-3 w-3" />
          )}
          Target {targetRatio.toFixed(1)}
        </div>
      </div>

      {/* Grid of compliance rows */}
      <div className="grid grid-cols-2 divide-x divide-border">
        {ROWS.map((row, i) => {
          const pass = ratio >= row.threshold
          return (
            <div
              key={i}
              className={cn(
                "flex items-center justify-between gap-2 p-3",
                i < 2 && "border-b border-border",
              )}
            >
              <div className="min-w-0">
                <div className="font-mono text-xs font-medium tracking-wider">
                  {row.label}
                </div>
                <div className="truncate font-mono text-[10px] text-muted-foreground">
                  {row.sub}
                </div>
              </div>
              <div
                className={cn(
                  "flex h-6 w-6 shrink-0 items-center justify-center rounded-sm",
                  pass
                    ? "bg-primary/15 text-primary"
                    : "bg-muted text-muted-foreground",
                )}
                aria-label={pass ? "Pass" : "Fail"}
              >
                {pass ? (
                  <Check className="h-3.5 w-3.5" />
                ) : (
                  <X className="h-3.5 w-3.5" />
                )}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
