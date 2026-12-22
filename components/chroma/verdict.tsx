import { Check, X } from "lucide-react"
import { cn } from "@/lib/utils"

export type Diagnosis = { title: string; body: string }

type Props = {
  ratio: number
  target: { label: string; value: number }
  autoFix: boolean
  /** Why auto-fix missed the target, if it did. */
  diagnosis: Diagnosis | null
  onFix: () => void
}

export function Verdict({ ratio, target, autoFix, diagnosis, onFix }: Props) {
  const pass = ratio >= target.value
  return (
    <section
      aria-label="Result"
      // Fits the button at all times, so nothing jumps when it goes away.
      className="flex min-h-20 items-center justify-between gap-4 border-b border-foreground px-4 py-3 sm:px-6"
    >
      <div className="flex min-w-0 items-start gap-3">
        <PassMark pass={pass} className="mt-0.5 size-7" />
        <div className="min-w-0">
          <p className="text-lg font-bold leading-6 sm:leading-8">
            <span role="status">
              {pass ? "Passes" : "Fails"} {target.label}
            </span>{" "}
            <span className="font-normal tabular-nums text-muted-foreground max-sm:block max-sm:text-base">
              {ratio.toFixed(2)}:1, needs {target.value.toFixed(1)}:1
            </span>
          </p>
          {diagnosis && (
            <div role="alert" className="mt-1 max-w-[62ch] text-sm leading-relaxed">
              <p className="font-bold">{diagnosis.title}</p>
              <p>{diagnosis.body}</p>
            </div>
          )}
        </div>
      </div>
      {!pass && !autoFix && (
        <button
          type="button"
          onClick={onFix}
          className="h-11 shrink-0 bg-primary px-5 text-sm font-bold text-primary-foreground hover:opacity-85"
        >
          Fix this pair
        </button>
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
