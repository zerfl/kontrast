"use client"

import { Lock, LockOpen, Pipette } from "lucide-react"
import { cn } from "@/lib/utils"
import { contrastRatio, parseHex } from "@/lib/colorUtils"
import { useId, useState } from "react"

type Props = {
  label: string
  value: string
  displayValue: string // value after fixing (may differ from input)
  /** Kept as is while a fix changes the other color. */
  kept: boolean
  onChange: (hex: string) => void
  onKeep: () => void
}

export function ColorField({
  label,
  value,
  displayValue,
  kept,
  onChange,
  onKeep,
}: Props) {
  const id = useId()
  const errorId = `${id}-error`
  const [raw, setRaw] = useState(value.replace(/^#/, ""))
  const [invalid, setInvalid] = useState(false)

  // keep text in sync when value changes from outside
  const [prevValue, setPrevValue] = useState(value)
  if (value !== prevValue) {
    setPrevValue(value)
    setRaw(value.replace(/^#/, ""))
    setInvalid(false)
  }

  const handleBlur = () => {
    const normalized = parseHex(raw)
    if (!normalized) {
      // Keep the last valid color and the typed text so it can be corrected.
      setInvalid(true)
      return
    }
    setInvalid(false)
    onChange(normalized)
    setRaw(normalized.replace(/^#/, ""))
  }

  const diff = displayValue.toLowerCase() !== value.toLowerCase()

  const iconColor =
    contrastRatio(value, "#ffffff") >
    contrastRatio(value, "#000000")
      ? "#ffffff"
      : "#000000"

  return (
    <div className="flex border border-input">
      {/* Swatch + native color input */}
      <div
        className="relative w-14 shrink-0 min-[380px]:w-20 border-r border-input has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring"
        style={{
          // The typed color, with the result beside it once they differ.
          background: diff
            ? `linear-gradient(90deg, ${value} 50%, ${displayValue} 50%)`
            : value,
        }}
      >
        <input
          type="color"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          aria-label={`${label} color picker`}
          className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
        />
        <Pipette
          aria-hidden
          className="pointer-events-none absolute bottom-2 left-2 size-4"
          style={{ color: iconColor }}
        />
      </div>

      <div className="min-w-0 flex-1 px-3 py-2">
        <label htmlFor={id} className="block text-sm font-medium">
          {label}
        </label>
        <div className="type-wide flex items-baseline text-[1.375rem] leading-8">
          <span aria-hidden className="text-muted-foreground">
            #
          </span>
          <input
            id={id}
            value={raw}
            onChange={(e) => {
              // The "#" is already shown in front of the input.
              const next = e.target.value.replace(/^\s*#/, "")
              setRaw(next)
              if (parseHex(next)) setInvalid(false)
            }}
            onBlur={handleBlur}
            onKeyDown={(e) => {
              if (e.key === "Enter") (e.target as HTMLInputElement).blur()
            }}
            spellCheck={false}
            autoComplete="off"
            autoCapitalize="none"
            aria-invalid={invalid}
            aria-describedby={invalid ? errorId : undefined}
            className="w-full min-w-0 bg-transparent uppercase tabular-nums"
          />
        </div>
        {/* Always render to reserve vertical space, so the controls below
            don't jump when a difference appears mid-interaction. */}
        {invalid ? (
          <p
            id={errorId}
            role="alert"
            className="truncate text-[13px] font-medium text-destructive"
          >
            Enter 3 or 6 hex digits
          </p>
        ) : (
          <p className={cn("truncate text-[13px]", !diff && "invisible")}>
            becomes{" "}
            <span className="font-bold uppercase tabular-nums">
              {displayValue}
            </span>
          </p>
        )}
      </div>

      <label
        className={cn(
          "flex w-16 shrink-0 flex-col items-center justify-center gap-1.5 border-l border-input text-xs font-medium min-[380px]:w-18 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring",
          kept ? "bg-primary text-primary-foreground" : "hover:bg-muted",
        )}
      >
        <input
          type="radio"
          name="keep"
          checked={kept}
          onChange={onKeep}
          aria-label={`Keep ${label.toLowerCase()}`}
          className="sr-only"
        />
        {kept ? (
          <Lock aria-hidden className="size-4" />
        ) : (
          <LockOpen aria-hidden className="size-4" />
        )}
        Keep
      </label>
    </div>
  )
}
