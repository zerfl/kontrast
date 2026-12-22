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
      className="grid grid-cols-2 gap-px border-b border-foreground bg-border @3xl:grid-cols-4"
    >
      <CopyButton
        name={`foreground ${fg}`}
        getText={() => fg}
        icon={<Swatch color={fg} />}
      >
        <span className="font-bold uppercase tabular-nums">{fg}</span>
      </CopyButton>
      <CopyButton
        name={`background ${bg}`}
        getText={() => bg}
        icon={<Swatch color={bg} />}
      >
        <span className="font-bold uppercase tabular-nums">{bg}</span>
      </CopyButton>
      <CopyButton
        name="CSS variables"
        getText={() =>
          `:root {\n  --foreground: ${fg};\n  --background: ${bg};\n}\n`
        }
        icon={<Braces className="size-5" aria-hidden />}
      >
        CSS variables
      </CopyButton>
      <CopyButton
        name="link"
        getText={() =>
          `${window.location.origin}${window.location.pathname}?${query}`
        }
        icon={<Link2 className="size-5" aria-hidden />}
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
      className="flex min-h-14 items-center gap-2.5 bg-background px-4 text-left text-sm font-medium hover:bg-muted focus-visible:-outline-offset-2 sm:px-6"
    >
      {icon}
      {children}
      <StatusIcon
        aria-hidden
        className={cn(
          "ml-auto size-4 shrink-0",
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
