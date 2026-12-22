import { Check, Undo2, X } from "lucide-react"
import { cn } from "@/lib/utils"

export type Diagnosis = { title: string; body: string }

type Props = {
  ratio: number
  target: { label: string; value: number }
  /** Ratio before the fix, if the output differs from the input. */
  previousRatio: number | null
  autoFix: boolean
  /** Why auto-fix missed the target, if it did. */
  diagnosis: Diagnosis | null
  onFix: () => void
  onUndo: () => void
}

export function Verdict({
  ratio,
  previousRatio,
  target,
  autoFix,
  diagnosis,
  onFix,
  onUndo,
}: Props) {
  const pass = ratio >= target.value
  return (
    <section
      aria-label="Result"
      // Fits the button at all times, so nothing jumps when it goes away.
      className="flex min-h-20 flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b border-foreground px-4 py-3 sm:px-6"
    >
      <div className="flex min-w-0 flex-1 items-start gap-3">
        <PassMark pass={pass} className="mt-0.5 size-7" />
        <div className="min-w-0">
          <p className="text-lg font-bold leading-6 sm:leading-8">
            <span role="status">
              {pass ? "Passes" : "Fails"} {target.label}
            </span>{" "}
            <span className="font-normal tabular-nums text-muted-foreground max-sm:block max-sm:text-base">
              {ratio.toFixed(2)}:1,{" "}
              {pass && previousRatio !== null
                ? `was ${previousRatio.toFixed(2)}:1`
                : `needs ${target.value.toFixed(1)}:1`}
            </span>
          </p>
        </div>
      </div>
      {!pass && !autoFix ? (
        <button
          type="button"
          onClick={onFix}
          className="h-11 shrink-0 bg-primary px-5 text-sm font-bold text-primary-foreground hover:opacity-85"
        >
          Fix this pair
        </button>
      ) : (
        previousRatio !== null && (
          <button
            type="button"
            onClick={onUndo}
            className="flex h-11 shrink-0 items-center gap-2 border border-foreground px-5 text-sm font-bold hover:bg-muted"
          >
            <Undo2 aria-hidden className="size-4" />
            Undo
          </button>
        )
      )}
      {diagnosis && (
        <div
          role="alert"
          className="mb-1 w-full text-sm leading-relaxed sm:pl-10"
        >
          <p className="font-bold">{diagnosis.title}</p>
          <p className="max-w-[70ch]">{diagnosis.body}</p>
        </div>
      )}
    </section>
  )
}

/** Pass is solid and fail is outlined, so the state never depends on color. */
export function PassMark({
  pass,
  className,
}: {
  pass: boolean
  className?: string
}) {
  const Icon = pass ? Check : X
  return (
    <span
      aria-hidden
      className={cn(
        "flex size-6 shrink-0 items-center justify-center border border-foreground",
        pass && "bg-foreground text-background",
        className,
      )}
    >
      <Icon className="size-4" strokeWidth={2.5} />
    </span>
  )
}
