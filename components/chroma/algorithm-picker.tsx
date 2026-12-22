"use client"

import type { FixingAlgorithm } from "@/lib/colorUtils"

const OPTIONS: {
  id: FixingAlgorithm
  name: string
  desc: string
}[] = [
  { id: "cielab", name: "CIELAB L*", desc: "Keeps the perceived hue best" },
  { id: "binary-hsl", name: "Binary HSL", desc: "Changes HSL lightness only" },
  { id: "direct-luma", name: "Direct Luma", desc: "Mixes in black or white" },
  { id: "annealing", name: "Annealing", desc: "May also change the chroma" },
]

type Props = {
  value: FixingAlgorithm
  onChange: (algo: FixingAlgorithm) => void
  disabled?: boolean
}

export function AlgorithmPicker({ value, onChange, disabled }: Props) {
  return (
    <fieldset disabled={disabled} className="disabled:opacity-50">
      <legend className="sr-only">Fixing algorithm</legend>
      {OPTIONS.map((opt) => (
        <label
          key={opt.id}
          className="group flex min-h-11 items-center gap-3 border-t border-border text-sm has-enabled:hover:bg-muted has-focus-visible:outline-2 has-focus-visible:outline-ring"
        >
          <input
            type="radio"
            name="algorithm"
            checked={value === opt.id}
            onChange={() => onChange(opt.id)}
            className="size-4 shrink-0 accent-foreground outline-none"
          />
          <span className="w-24 shrink-0 font-semibold group-has-checked:font-extrabold">
            {opt.name}
          </span>
          <span className="py-1 text-[13px] leading-snug text-muted-foreground">
            {opt.desc}
          </span>
        </label>
      ))}
    </fieldset>
  )
}
