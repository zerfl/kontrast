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
    <section
      aria-label="Copy output"
      className="grid grid-cols-2 gap-2 rounded-md border border-border bg-card p-3 sm:flex sm:flex-wrap"
    >
      <CopyButton
        name="foreground hex"
        getText={() => fg}
        icon={<Swatch color={fg} />}
      >
        <span className="font-mono">{fg}</span>
      </CopyButton>
      <CopyButton
        name="background hex"
        getText={() => bg}
        icon={<Swatch color={bg} />}
      >
        <span className="font-mono">{bg}</span>
      </CopyButton>
      <CopyButton
        name="CSS variables"
        getText={() =>
          `:root {\n  --foreground: ${fg};\n  --background: ${bg};\n}\n`
        }
        icon={<Braces className="h-3.5 w-3.5" aria-hidden />}
      >
        CSS variables
      </CopyButton>
      <CopyButton
        name="link"
        getText={() =>
          `${window.location.origin}${window.location.pathname}?${query}`
        }
        icon={<Link2 className="h-3.5 w-3.5" aria-hidden />}
        className="sm:ml-auto"
      >
        Link
      </CopyButton>
    </section>
  )
}

function Swatch({ color }: { color: string }) {
  return (
    <span
      aria-hidden
      className="h-3.5 w-3.5 shrink-0 rounded-sm ring-1 ring-inset ring-border"
      style={{ backgroundColor: color }}
    />
  )
}

function CopyButton({
  name,
  getText,
  icon,
  className,
  children,
}: {
  name: string
  getText: () => string
  icon: React.ReactNode
  className?: string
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
      className={cn(
        "flex h-9 items-center gap-2 rounded-sm border border-border bg-background/60 px-2.5 text-xs transition-colors hover:border-foreground/40",
        className,
      )}
    >
      {icon}
      {children}
      <StatusIcon
        aria-hidden
        className={cn(
          "ml-auto h-3.5 w-3.5 shrink-0",
          !result
            ? "text-muted-foreground"
            : result.ok
              ? "text-primary"
              : "text-destructive",
        )}
      />
      <span role="status" className="sr-only">
        {result && (result.ok ? `Copied ${name}` : `Could not copy ${name}`)}
      </span>
    </button>
  )
}
