type Props = {
  fg: string
  bg: string
  ratio: number
}

/**
 * The ratio set in the pair itself. The two colors trade places at the center
 * line, because contrast is the same in both directions. It may be illegible
 * by design, so the verdict below repeats the ratio in the interface colors.
 */
export function RatioStage({ fg, bg, ratio }: Props) {
  const text = ratio.toFixed(2)
  return (
    <div
      role="img"
      aria-label={`Contrast ratio ${text} to 1, shown in the output colors`}
      className="@container relative overflow-hidden border-b border-foreground"
    >
      <Layer text={text} color={fg} background={bg} caption={`${fg.toUpperCase()} on ${bg.toUpperCase()}`} />
      <Layer
        text={text}
        color={bg}
        background={fg}
        caption={`${bg.toUpperCase()} on ${fg.toUpperCase()}`}
        inverted
      />
    </div>
  )
}

function Layer({
  text,
  color,
  background,
  caption,
  inverted,
}: {
  text: string
  color: string
  background: string
  caption: string
  inverted?: boolean
}) {
  return (
    <div
      className={inverted ? "absolute inset-0" : undefined}
      style={{
        color,
        backgroundColor: background,
        clipPath: inverted ? "inset(0 0 0 50%)" : undefined,
      }}
    >
      <div
        className="type-wide flex items-center justify-center pt-[0.17em] pb-[calc(0.12em+1.75rem)] leading-[0.74] tabular-nums"
        // Ratios of 10 and up have one more digit to fit.
        style={{
          fontSize: `min(${text.length > 4 ? 27 : 33}cqw, 46vh)`,
          letterSpacing: "-0.05em",
        }}
      >
        {text}
      </div>
      <div
        className={`absolute inset-x-4 bottom-3 text-xs font-medium tabular-nums sm:inset-x-6 sm:bottom-5 sm:text-sm ${inverted ? "text-right" : ""}`}
      >
        {caption}
      </div>
    </div>
  )
}
