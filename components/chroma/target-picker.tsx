"use client"

import type { TargetId } from "@/lib/pairParams"

export const TARGETS: { id: TargetId; label: string; value: number }[] = [
  { id: "AA-LG", label: "AA large", value: 3 },
  { id: "AA", label: "AA", value: 4.5 },
  { id: "AAA-LG", label: "AAA large", value: 4.5 },
  { id: "AAA", label: "AAA", value: 7 },
]

type Props = {
  value: TargetId
  onChange: (id: TargetId) => void
}

export function TargetPicker({ value, onChange }: Props) {
  return (
    <fieldset className="grid grid-cols-4 border border-input">
      <legend className="sr-only">WCAG target</legend>
      {TARGETS.map((t) => (
        <label
          key={t.id}
          className="flex flex-col gap-0.5 border-input px-1.5 py-2 min-[380px]:px-2 not-first-of-type:border-l hover:bg-muted has-checked:bg-primary has-checked:text-primary-foreground has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring"
        >
          <input
            type="radio"
            name="target"
            checked={value === t.id}
            onChange={() => onChange(t.id)}
            className="sr-only"
          />
          <span className="type-wide text-xl leading-tight tabular-nums">
            {t.value.toFixed(1)}
          </span>
          <span className="whitespace-nowrap text-xs font-medium max-[379px]:tracking-tight">{t.label}</span>
        </label>
      ))}
    </fieldset>
  )
}
