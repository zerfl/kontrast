"use client"

import type { FixingAlgorithm } from "@/lib/colorUtils"
import { cn } from "@/lib/utils"

const OPTIONS: {
  id: FixingAlgorithm
  name: string
  desc: string
}[] = [
  {
    id: "binary-hsl",
    name: "Binary HSL",
    desc: "Binary search over HSL lightness. Fast and hue-stable.",
  },
  {
    id: "cielab",
    name: "CIELAB L*",
    desc: "Adjusts L* in CIELAB. Best perceptual hue preservation.",
  },
  {
    id: "direct-luma",
    name: "Direct Luma",
    desc: "Linear mix toward black or white. Minimal shifts.",
  },
  {
    id: "annealing",
    name: "Annealing",
    desc: "Simulated annealing in LAB. Allows chroma adaptation.",
  },
]

type Props = {
  value: FixingAlgorithm
  onChange: (algo: FixingAlgorithm) => void
  disabled?: boolean
}

export function AlgorithmPicker({ value, onChange, disabled }: Props) {
  return (
    <div
      role="radiogroup"
      aria-label="Fixing algorithm"
      className={cn(
        "grid grid-cols-1 gap-2 sm:grid-cols-2",
        disabled && "opacity-50",
      )}
    >
      {OPTIONS.map((opt) => {
        const active = value === opt.id
        return (
          <button
            key={opt.id}
            role="radio"
            aria-checked={active}
            disabled={disabled}
            onClick={() => onChange(opt.id)}
            className={cn(
              "flex flex-col gap-1 rounded-md border bg-card p-3 text-left transition-colors",
              "hover:border-foreground/40",
              active ? "border-primary bg-primary/5" : "border-border",
              disabled && "cursor-not-allowed hover:border-border",
            )}
          >
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">{opt.name}</span>
              <span
                className={cn(
                  "h-1.5 w-1.5 rounded-full",
                  active ? "bg-primary" : "bg-border",
                )}
              />
            </div>
            <p className="text-pretty text-xs leading-relaxed text-muted-foreground">
              {opt.desc}
            </p>
          </button>
        )
      })}
    </div>
  )
}
