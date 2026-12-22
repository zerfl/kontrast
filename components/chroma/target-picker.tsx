"use client"

import { Check, X } from "lucide-react"
import type { TargetId } from "@/lib/pairParams"

export const TARGETS: {
  id: TargetId
  label: string
  level: string
  use: string
  value: number
  hint: string
}[] = [
  {
    id: "AA",
    label: "AA",
    level: "AA",
    use: "Normal",
    value: 4.5,
    hint: "The common standard, for normal text.",
  },
  {
    id: "AA-LG",
    label: "AA large",
    level: "AA",
    use: "Large",
    value: 3,
    hint: "For text from 24px, or from 19px in bold.",
  },
  {
    id: "AAA",
    label: "AAA",
    level: "AAA",
    use: "Normal",
    value: 7,
    hint: "The strictest standard, for normal text.",
  },
  {
    id: "AAA-LG",
    label: "AAA large",
    level: "AAA",
    use: "Large",
    value: 4.5,
    hint: "Strict, for text from 24px, or 19px in bold.",
  },
]

type Props = {
  value: TargetId
  /** Current output ratio, to show which levels it already reaches. */
  ratio: number
  onChange: (id: TargetId) => void
}

export function TargetPicker({ value, ratio, onChange }: Props) {
  return (
    <>
      <fieldset className="grid grid-cols-4 border border-input">
        <legend className="sr-only">Target</legend>
        {TARGETS.map((t) => {
          const pass = ratio >= t.value
          const Icon = pass ? Check : X
          return (
            <label
              key={t.id}
              className="flex flex-col border-input px-1.5 py-2 min-[380px]:px-2 not-first-of-type:border-l hover:bg-muted has-checked:bg-primary has-checked:text-primary-foreground has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring"
            >
              <input
                type="radio"
                name="target"
                checked={value === t.id}
                onChange={() => onChange(t.id)}
                className="sr-only"
              />
              <span className="type-wide text-base leading-tight min-[380px]:text-xl">{t.level}</span>
              <span className="text-[13px] font-medium">{t.use}</span>
              <span className="mt-1 flex items-center gap-1 text-[13px] tabular-nums">
                <Icon aria-hidden className="size-3.5" strokeWidth={2.5} />
                {t.value.toFixed(1)}:1
                <span className="sr-only">{pass ? "reached" : "not reached"}</span>
              </span>
            </label>
          )
        })}
      </fieldset>
      <p className="mt-2 text-[13px] text-muted-foreground">
        {TARGETS.find((t) => t.id === value)!.hint}
      </p>
    </>
  )
}
