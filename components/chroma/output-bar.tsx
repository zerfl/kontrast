"use client"

import { cn } from "@/lib/utils"
import { Braces, Check, Copy, Link2, X } from "lucide-react"
import { useEffect, useState } from "react"

type Props = {
  fg: string
  bg: string
  /** Query string that reproduces the current state. */
  query: string
}

export function OutputBar({ fg, bg, query }: Props) {
  return (
    <div
      className="grid grid-cols-2 gap-px border border-input bg-input"
    >
      <CopyButton
        name={`foreground ${fg}`}
        getText={() => fg}
        icon={<Swatch color={fg} />}
      >
        <Label name="Foreground" value={fg.toUpperCase()} />
      </CopyButton>
      <CopyButton
        name={`background ${bg}`}
        getText={() => bg}
        icon={<Swatch color={bg} />}
      >
        <Label name="Background" value={bg.toUpperCase()} />
      </CopyButton>
      <CopyButton
        name="CSS variables"
        getText={() =>
          `:root {\n  --foreground: ${fg};\n  --background: ${bg};\n}\n`
        }
        icon={<Braces className="size-5" aria-hidden />}
      >
        <Label name="Both as" value="CSS" />
      </CopyButton>
      <CopyButton
        name="link"
        getText={() =>
          `${window.location.origin}${window.location.pathname}?${query}`
        }
        icon={<Link2 className="size-5" aria-hidden />}
      >
        <Label name="Share a" value="Link" />
      </CopyButton>
    </div>
  )
}

function Label({ name, value }: { name: string; value: string }) {
  return (
    <span className="min-w-0">
      <span className="block text-xs text-muted-foreground">{name}</span>
      <span className="block font-bold tabular-nums">{value}</span>
    </span>
  )
}

function Swatch({ color }: { color: string }) {
  return (
    <span
      aria-hidden
      className="size-5 shrink-0 border border-input"
      style={{ backgroundColor: color }}
    />
  )
}

function CopyButton({
  name,
  getText,
  icon,
  children,
}: {
  name: string
  getText: () => string
  icon: React.ReactNode
  children: React.ReactNode
}) {
  // A new object per click restarts the timer when tapping repeatedly.
  const [result, setResult] = useState<{ ok: boolean } | null>(null)

  useEffect(() => {
    if (!result) return
    const timer = setTimeout(() => setResult(null), 2000)
    return () => clearTimeout(timer)
  }, [result])

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(getText())
      setResult({ ok: true })
    } catch {
      setResult({ ok: false })
    }
  }

  const StatusIcon = !result ? Copy : result.ok ? Check : X

  return (
    <button
      type="button"
      onClick={copy}
      aria-label={`Copy ${name}`}
      className="flex min-h-14 items-center gap-2 bg-background px-2.5 min-[380px]:gap-2.5 min-[380px]:px-3 text-left text-sm font-medium hover:bg-muted focus-visible:-outline-offset-2"
    >
      {icon}
      {result ? (
        <span aria-hidden className="font-bold">
          {result.ok ? "Copied" : "Copy failed"}
        </span>
      ) : (
        children
      )}
      <StatusIcon
        aria-hidden
        className={cn(
          "ml-auto size-4 shrink-0 max-[379px]:hidden",
          !result
            ? "text-muted-foreground"
            : result.ok
              ? "text-foreground"
              : "text-destructive",
        )}
      />
      <span role="status" className="sr-only">
        {result && (result.ok ? `Copied ${name}` : `Could not copy ${name}`)}
      </span>
    </button>
  )
}
