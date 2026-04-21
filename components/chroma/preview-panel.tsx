"use client"

import { Lock, RefreshCw } from "lucide-react"

type Props = {
  fg: string
  bg: string
  targetRatio: number
  ratio: number
}

export function PreviewPanel({ fg, bg, targetRatio, ratio }: Props) {
  const border = `color-mix(in oklab, ${fg} 20%, transparent)`
  const muted = `color-mix(in oklab, ${fg} 65%, ${bg})`
  const subtle = `color-mix(in oklab, ${fg} 8%, ${bg})`
  const meets = ratio >= targetRatio

  return (
    <figure
      className="overflow-hidden rounded-xl border border-border bg-card shadow-[0_30px_60px_-30px_rgba(0,0,0,0.5)]"
      aria-label="Live preview of the engineered color pair"
    >
      {/* Browser chrome */}
      <div className="flex items-center gap-2 border-b border-border bg-muted/40 px-3 py-2 sm:gap-3 sm:px-4 sm:py-2.5">
        {/* Traffic lights */}
        <div className="flex items-center gap-1 sm:gap-1.5" aria-hidden="true">
          <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f57] sm:h-3 sm:w-3" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#febc2e] sm:h-3 sm:w-3" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#28c840] sm:h-3 sm:w-3" />
        </div>

        {/* Address bar */}
        <div className="flex min-w-0 flex-1 items-center gap-1.5 rounded-md border border-border bg-background/60 px-2 py-1 text-xs sm:gap-2 sm:px-3">
          <Lock
            className="h-3 w-3 shrink-0 text-muted-foreground"
            aria-hidden="true"
          />
          <span className="truncate font-mono text-muted-foreground">
            preview.local<span className="text-foreground/60">/pair</span>
            {/* Query string is valuable context on desktop but just clutter on phones. */}
            <span className="hidden text-muted-foreground sm:inline">
              ?fg={fg.replace("#", "").toLowerCase()}&bg=
              {bg.replace("#", "").toLowerCase()}
            </span>
          </span>
          <RefreshCw
            className="ml-auto hidden h-3 w-3 shrink-0 text-muted-foreground sm:block"
            aria-hidden="true"
          />
        </div>

        {/* Ratio badge in chrome */}
        <div
          className="flex shrink-0 items-center gap-1 rounded-md border border-border bg-background/60 px-1.5 py-1 font-mono text-[10px] tabular-nums sm:gap-1.5 sm:px-2"
          aria-label={`Current contrast ratio ${ratio.toFixed(2)} to 1`}
        >
          <span
            className={`h-1.5 w-1.5 rounded-full ${meets ? "bg-primary" : "bg-destructive"}`}
            aria-hidden="true"
          />
          <span className="text-foreground">{ratio.toFixed(2)}:1</span>
          <span className="hidden text-muted-foreground sm:inline">
            / {targetRatio.toFixed(1)}
          </span>
        </div>
      </div>

      {/* Rendered page */}
      <div style={{ backgroundColor: bg, color: fg }}>
        {/* Fake app header */}
        <div
          className="flex items-center justify-between gap-3 border-b px-4 py-3 sm:gap-4 sm:px-6"
          style={{ borderColor: border }}
        >
          <div className="flex items-center gap-2">
            <span
              className="h-4 w-4 rounded-sm"
              style={{ backgroundColor: fg }}
              aria-hidden="true"
            />
            <span className="text-sm font-semibold tracking-tight">Acme</span>
            <span
              className="ml-3 hidden text-xs sm:inline"
              style={{ color: muted }}
            >
              Dashboard · Reports · Settings
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              className="hidden rounded-md px-2.5 py-1 text-xs sm:inline"
              style={{ color: muted }}
            >
              Sign in
            </button>
            <button
              type="button"
              className="rounded-md px-2.5 py-1 text-xs font-medium"
              style={{ backgroundColor: fg, color: bg }}
            >
              Get started
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="grid gap-6 p-4 sm:grid-cols-[1.3fr_1fr] sm:p-6 lg:p-8">
          {/* Typography column */}
          <div className="flex flex-col gap-4">
            <span
              className="text-[10px] font-medium uppercase tracking-[0.2em]"
              style={{ color: muted }}
            >
              Changelog · v2.4
            </span>
            <h2 className="text-pretty text-2xl font-semibold leading-tight tracking-tight sm:text-3xl lg:text-4xl">
              Typography renders at its intended weight.
            </h2>
            <p className="text-base leading-relaxed">
              Body copy at 16px sits on the engineered pair. Read a full sentence
              and a second one to feel the rhythm at paragraph length.
            </p>
            <p className="text-sm leading-relaxed" style={{ color: muted }}>
              Secondary copy at 14px — used for metadata, captions, and the kind
              of labels that usually fail contrast checks first.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                className="rounded-md px-3.5 py-1.5 text-sm font-medium"
                style={{ backgroundColor: fg, color: bg }}
              >
                Primary action
              </button>
              <button
                type="button"
                className="rounded-md border px-3.5 py-1.5 text-sm font-medium"
                style={{ borderColor: fg, color: fg }}
              >
                Secondary
              </button>
              <a
                href="#"
                onClick={(e) => e.preventDefault()}
                className="text-sm underline underline-offset-4"
                style={{ color: fg }}
              >
                Learn more
              </a>
            </div>
          </div>

          {/* Card column */}
          <div className="flex flex-col gap-3">
            <div
              className="rounded-lg border p-4"
              style={{ borderColor: border, backgroundColor: subtle }}
            >
              <div className="flex items-center justify-between">
                <span
                  className="text-[10px] font-medium uppercase tracking-[0.18em]"
                  style={{ color: muted }}
                >
                  Revenue · 30d
                </span>
                <span
                  className="flex items-center gap-1 text-[10px]"
                  style={{ color: muted }}
                >
                  <span
                    className="h-1.5 w-1.5 rounded-full"
                    style={{ backgroundColor: fg }}
                    aria-hidden="true"
                  />
                  Live
                </span>
              </div>
              <div className="mt-2 text-3xl font-semibold tabular-nums tracking-tight">
                $48,210
              </div>
              <div className="mt-0.5 text-xs" style={{ color: muted }}>
                +12.4% vs previous period
              </div>

              {/* Simple bar sparkline */}
              <div
                className="mt-4 flex h-10 items-end gap-1"
                aria-hidden="true"
              >
                {[0.4, 0.55, 0.3, 0.65, 0.5, 0.8, 0.45, 0.7, 0.9, 0.6, 0.75, 1].map(
                  (h, i) => (
                    <span
                      key={i}
                      className="flex-1 rounded-sm"
                      style={{
                        height: `${h * 100}%`,
                        backgroundColor: fg,
                        opacity: 0.25 + h * 0.7,
                      }}
                    />
                  ),
                )}
              </div>
            </div>

            <div
              className="flex items-center justify-between rounded-lg border p-3 text-sm"
              style={{ borderColor: border }}
            >
              <div className="flex items-center gap-2">
                <span
                  className="h-6 w-6 rounded-full"
                  style={{ backgroundColor: fg }}
                  aria-hidden="true"
                />
                <div className="flex flex-col">
                  <span className="font-medium leading-tight">Jamie Chen</span>
                  <span className="text-xs" style={{ color: muted }}>
                    Invited you to a project
                  </span>
                </div>
              </div>
              <span
                className="rounded-full border px-2 py-0.5 text-[10px]"
                style={{ borderColor: border, color: muted }}
              >
                2m
              </span>
            </div>
          </div>
        </div>
      </div>
    </figure>
  )
}
