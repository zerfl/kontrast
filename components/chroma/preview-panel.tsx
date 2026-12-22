import { ArrowRight, Check, Search } from "lucide-react"

const BARS = [38, 52, 30, 64, 48, 80, 58, 92, 70, 100]

/**
 * The pair in use. Every element is painted with exactly these two colors (no
 * tints), so what passes here is what the ratio says. Nothing is interactive.
 */
export function PreviewPanel({ fg, bg }: { fg: string; bg: string }) {
  const filled = { backgroundColor: fg, color: bg }
  const outlined = { borderColor: fg }

  return (
    <figure
      aria-label="Preview of the output colors in use"
      className="grid gap-x-12 gap-y-8 px-4 py-8 sm:px-6 sm:py-10 @3xl:grid-cols-[1.25fr_1fr]"
      style={{ color: fg, backgroundColor: bg }}
    >
      <div>
        <p className="type-wide text-pretty text-[2rem] leading-[1.05] sm:text-[2.75rem]">
          Can you read this at a glance?
        </p>
        <p className="mt-4 max-w-[52ch] text-base leading-relaxed">
          This is body text at 16 pixels, the size most people read all day.
          Try it outside in the sun, or on an old screen with the brightness
          turned down.
        </p>
        <p className="mt-3 max-w-[52ch] text-[13px] leading-relaxed">
          Captions, labels and timestamps at 13 pixels are the first to
          disappear when contrast is too low.
        </p>
        <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-3 text-sm font-semibold">
          <span className="flex h-11 items-center px-5" style={filled}>
            Primary
          </span>
          <span className="flex h-11 items-center border px-5" style={outlined}>
            Secondary
          </span>
          <span className="flex items-center gap-1 underline underline-offset-4">
            Text link <ArrowRight aria-hidden className="size-4" />
          </span>
        </div>
      </div>

      <div className="flex flex-col gap-5 text-sm">
        <div className="flex h-11 items-center gap-2 border px-3" style={outlined}>
          <Search aria-hidden className="size-4 shrink-0" />
          Search orders
        </div>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
          <span className="flex items-center gap-2">
            <span className="flex size-5 items-center justify-center" style={filled}>
              <Check aria-hidden className="size-4" strokeWidth={3} />
            </span>
            Checked
          </span>
          <span className="flex items-center gap-2">
            <span className="size-5 border" style={outlined} />
            Unchecked
          </span>
          <span className="px-2 py-0.5 text-xs font-bold" style={filled}>
            New
          </span>
        </div>
        <div className="flex min-h-28 flex-1 flex-col">
          <div className="mb-3 flex justify-between font-semibold">
            <span>Orders per day</span>
            <span>Sample data</span>
          </div>
          <div
            aria-hidden
            className="flex flex-1 items-end gap-1.5 border-b"
            style={outlined}
          >
            {BARS.map((height) => (
              <span
                key={height}
                className="flex-1"
                style={{ height: `${height}%`, backgroundColor: fg }}
              />
            ))}
          </div>
        </div>
      </div>
    </figure>
  )
}
