import { PassMark } from "@/components/chroma/verdict"

const ROWS = [
  { level: "AA", use: "Large text", threshold: 3 },
  { level: "AA", use: "Normal text", threshold: 4.5 },
  { level: "AAA", use: "Large text", threshold: 4.5 },
  { level: "AAA", use: "Normal text", threshold: 7 },
]

export function ResultsGrid({ ratio }: { ratio: number }) {
  return (
    <ul
      aria-label="WCAG levels"
      className="grid grid-cols-2 gap-px bg-border @3xl:grid-cols-4"
    >
      {ROWS.map((row) => {
        const pass = ratio >= row.threshold
        return (
          <li
            key={row.level + row.use}
            className="flex items-start justify-between gap-2 bg-background px-4 py-4 sm:px-6"
          >
            <div className="min-w-0">
              <div className="type-wide text-2xl leading-none">{row.level}</div>
              <div className="mt-2 text-sm font-medium">{row.use}</div>
              <div className="text-sm tabular-nums text-muted-foreground">
                {pass ? "Passes" : "Fails"}, needs {row.threshold.toFixed(1)}:1
              </div>
            </div>
            <PassMark pass={pass} />
          </li>
        )
      })}
    </ul>
  )
}
