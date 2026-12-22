type Pair = { fg: string; bg: string; ratio: number }

/** Input next to output, each as a sample with its exact values. */
export function Comparison({ input, output }: { input: Pair; output: Pair }) {
  return (
    <ul className="grid gap-px border-t border-border bg-border sm:grid-cols-2">
      <Side name="Input" {...input} />
      <Side name="Output" {...output} />
    </ul>
  )
}

function Side({ name, fg, bg, ratio }: Pair & { name: string }) {
  return (
    <li className="flex items-center gap-4 bg-background px-4 py-4 sm:px-6">
      <span
        aria-hidden
        className="type-wide flex size-14 shrink-0 items-center justify-center border border-border text-xl"
        style={{ color: fg, backgroundColor: bg }}
      >
        Aa
      </span>
      <div className="min-w-0 text-sm">
        <p className="font-medium">{name}</p>
        <p className="tabular-nums">
          <span className="font-bold">{ratio.toFixed(2)}:1</span>{" "}
          <span className="text-muted-foreground">
            {fg.toUpperCase()} on {bg.toUpperCase()}
          </span>
        </p>
      </div>
    </li>
  )
}
