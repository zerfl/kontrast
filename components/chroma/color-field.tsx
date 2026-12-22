"use client"

import { Lock, LockOpen, Pipette } from "lucide-react"
import { cn } from "@/lib/utils"
import { parseHex } from "@/lib/colorUtils"
import { useId, useState } from "react"

type Props = {
  label: string
  role: "FG" | "BG"
  value: string
  displayValue: string // value after fixing (may differ from input)
  locked: boolean
  onChange: (hex: string) => void
  onToggleLock: () => void
}

export function ColorField({
  label,
  role,
  value,
  displayValue,
  locked,
  onChange,
  onToggleLock,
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

  return (
    <div
      className={cn(
        "group relative rounded-md border bg-card transition-colors",
        locked ? "border-primary/50" : "border-border",
      )}
    >
      <div className="flex items-center justify-between px-3 pt-2.5">
        <div className="flex items-center gap-2">
          <span className="font-mono text-[10px] uppercase tracking-[0.15em] text-muted-foreground">
            {role}
          </span>
          <span className="text-xs font-medium">{label}</span>
        </div>
        <button
          type="button"
          onClick={onToggleLock}
          aria-pressed={locked}
          aria-label={locked ? `Unlock ${label}` : `Lock ${label}`}
          className={cn(
            "flex h-6 items-center gap-1.5 rounded-sm px-1.5 font-mono text-[10px] uppercase tracking-wider transition-colors",
            locked
              ? "bg-primary text-primary-foreground"
              : "bg-muted text-muted-foreground hover:text-foreground",
          )}
        >
          {locked ? <Lock className="h-3 w-3" /> : <LockOpen className="h-3 w-3" />}
          {locked ? "Locked" : "Unlocked"}
        </button>
      </div>

      <div className="flex items-center gap-3 px-3 pb-3 pt-2">
        {/* Swatch + native color input */}
        <div
          className="relative h-14 w-14 shrink-0 overflow-hidden rounded-sm ring-1 ring-inset ring-border"
          style={{ backgroundColor: displayValue }}
        >
          <input
            type="color"
            value={displayValue}
            onChange={(e) => onChange(e.target.value)}
            aria-label={`${label} color picker`}
            className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
          />
          <Pipette
            aria-hidden
            className="pointer-events-none absolute right-1 top-1 h-3 w-3 text-foreground/60 mix-blend-difference"
          />
        </div>

        {/* Hex input + diff */}
        <div className="min-w-0 flex-1">
          <label
            htmlFor={id}
            className="block font-mono text-[10px] uppercase tracking-wider text-muted-foreground"
          >
            HEX
          </label>
          <div className="flex items-center gap-1">
            <span className="font-mono text-base text-muted-foreground">#</span>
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
              aria-invalid={invalid}
              aria-describedby={invalid ? errorId : undefined}
              className="w-full min-w-0 bg-transparent font-mono text-base tracking-wider outline-none"
            />
          </div>
          {/* Always render to reserve vertical space — prevents the controls
              below from jumping when a color diff appears mid-interaction
              (e.g. dragging the brightness slider). */}
          {invalid ? (
            <p
              id={errorId}
              role="alert"
              className="mt-1 truncate text-[11px] text-destructive"
            >
              Enter 3 or 6 hex digits
            </p>
          ) : (
            <div
              className={cn(
                "mt-1 flex items-center gap-1.5 text-[11px] text-primary transition-opacity duration-150",
                diff ? "opacity-100" : "invisible opacity-0",
              )}
              aria-hidden={!diff}
            >
              <span className="inline-block h-1.5 w-1.5 rounded-full bg-primary" />
              <span className="truncate font-mono">
                → {displayValue.toUpperCase()}
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
