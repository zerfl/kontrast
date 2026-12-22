import {
  ArrowRight,
  Bell,
  Bookmark,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Folder,
  Heart,
  Info,
  Mail,
  Minus,
  Plus,
  Search,
  Settings,
  Star,
  Trash2,
  User,
} from "lucide-react"
import { cn } from "@/lib/utils"

/**
 * The pair in use. Every element is painted with exactly these two colors (no
 * tints), so what passes here is what the ratio says. Nothing is interactive.
 *
 * `text-(--fg)` and `bg-(--fg)` follow the pair; FILLED swaps the two.
 */
const FILLED = "bg-(--fg) text-(--bg)"
const LINE = "border-(--fg)"

export function PreviewPanel({ fg, bg }: { fg: string; bg: string }) {
  return (
    <figure
      role="img"
      aria-label="Example website and components in the output colors"
      className="bg-(--bg) text-sm text-(--fg)"
      style={{ "--fg": fg, "--bg": bg } as React.CSSProperties}
    >
      <SiteHeader />
      <div className="grid gap-x-12 gap-y-8 px-4 py-8 sm:px-6 sm:py-10 @3xl:grid-cols-[1.25fr_1fr]">
        <Typography />
        <Form />
      </div>
      <div
        className={cn(
          "grid gap-x-10 gap-y-9 border-t px-4 py-8 sm:px-6 sm:py-10 @xl:grid-cols-2 @4xl:grid-cols-3",
          LINE,
        )}
      >
        <Calendar />
        <Messages />
        <Menu />
        <Product />
        <Chart />
        <Status />
      </div>
      <Orders />
      <Footer />
    </figure>
  )
}

function SiteHeader() {
  return (
    <div
      className={cn(
        "flex h-16 items-center justify-between gap-4 border-b px-4 sm:px-6",
        LINE,
      )}
    >
      <span className="text-lg font-bold">Harbor</span>
      <span className="hidden items-center gap-6 font-medium @xl:flex">
        <span className={cn("border-b-2 py-1", LINE)}>Shop</span>
        <span>Journal</span>
        <span>About</span>
      </span>
      <span className="flex items-center gap-4">
        <Search className="size-5" />
        <span className="relative">
          <Bell className="size-5" />
          <span
            className={cn(
              "absolute -top-2 -right-2 flex size-4 items-center justify-center rounded-full text-[11px] font-bold",
              FILLED,
            )}
          >
            3
          </span>
        </span>
        <span className={cn("flex h-9 items-center px-4 font-semibold", FILLED)}>
          Sign up
        </span>
      </span>
    </div>
  )
}

function Typography() {
  return (
    <div>
      <p className="type-wide text-pretty text-[2rem] leading-[1.05] sm:text-[2.75rem]">
        Can you read this at a glance?
      </p>
      <p className="mt-4 max-w-[52ch] text-base leading-relaxed">
        This is body text at 16 pixels, the size most people read all day. Try
        it outside in the sun, or on an old screen with the brightness turned
        down.
      </p>
      <p className="mt-3 max-w-[52ch] text-[13px] leading-relaxed">
        Captions, labels and timestamps at 13 pixels are the first to disappear
        when contrast is too low.
      </p>
      <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-3 font-semibold">
        <span className={cn("flex h-11 items-center px-5", FILLED)}>
          Primary
        </span>
        <span className={cn("flex h-11 items-center border px-5", LINE)}>
          Secondary
        </span>
        <span className="flex items-center gap-1 underline underline-offset-4">
          Text link <ArrowRight className="size-4" />
        </span>
      </div>
      <div className="mt-6 flex flex-wrap gap-2 text-[13px] font-medium">
        <span className={cn("px-2.5 py-1", FILLED)}>New</span>
        <span className={cn("border px-2.5 py-1", LINE)}>Draft</span>
        <span className={cn("rounded-full px-3 py-1", FILLED)}>Selected</span>
        <span className={cn("rounded-full border px-3 py-1", LINE)}>
          Filter
        </span>
      </div>
    </div>
  )
}

function Form() {
  return (
    <div className="flex flex-col gap-4">
      <div>
        <p className="mb-1.5 font-semibold">Email</p>
        <p className={cn("flex h-11 items-center gap-2 border px-3", LINE)}>
          <Mail className="size-4 shrink-0" />
          name@example.com
        </p>
      </div>
      <div>
        <p className="mb-1.5 font-semibold">Country</p>
        <p
          className={cn(
            "flex h-11 items-center justify-between border px-3 outline-2 outline-offset-2 outline-(--fg)",
            LINE,
          )}
        >
          Germany <ChevronDown className="size-4" />
        </p>
      </div>
      <div className="flex flex-wrap gap-x-6 gap-y-3 pt-1">
        <span className="flex items-center gap-2">
          <span className={cn("flex size-5 items-center justify-center", FILLED)}>
            <Check className="size-4" strokeWidth={3} />
          </span>
          Checked
        </span>
        <span className="flex items-center gap-2">
          <span className={cn("size-5 border", LINE)} />
          Unchecked
        </span>
        <span className="flex items-center gap-2">
          <span
            className={cn(
              "flex size-5 items-center justify-center rounded-full border",
              LINE,
            )}
          >
            <span className="size-2.5 rounded-full bg-(--fg)" />
          </span>
          Option
        </span>
      </div>
      <div className="flex items-center justify-between gap-4">
        Email me about new products
        <Toggle on />
      </div>
      <span
        className={cn(
          "mt-auto flex h-11 items-center justify-center font-semibold",
          FILLED,
        )}
      >
        Create account
      </span>
    </div>
  )
}

function Toggle({ on }: { on?: boolean }) {
  return (
    <span
      className={cn(
        "flex h-6 w-11 shrink-0 items-center rounded-full border p-0.5",
        LINE,
        on && "justify-end bg-(--fg)",
      )}
    >
      <span
        className={cn("size-4.5 rounded-full", on ? "bg-(--bg)" : "bg-(--fg)")}
      />
    </span>
  )
}

function Calendar() {
  // December 2026 starts on a Tuesday.
  const days = [null, ...Array.from({ length: 31 }, (_, i) => i + 1)]
  return (
    <div>
      <div className="mb-3 flex items-center justify-between">
        <span className="text-base font-bold">December 2026</span>
        <span className="flex gap-3">
          <ChevronLeft className="size-5" />
          <ChevronRight className="size-5" />
        </span>
      </div>
      <div className="grid grid-cols-7 text-center tabular-nums">
        {["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"].map((day) => (
          <span key={day} className="py-1.5 text-[13px] font-semibold">
            {day}
          </span>
        ))}
        {days.map((day, i) => (
          <span
            key={i}
            className={cn(
              "flex h-9 items-center justify-center",
              day && day >= 15 && day <= 18 && FILLED,
              day === 22 && "border border-(--fg) font-bold",
            )}
          >
            {day}
          </span>
        ))}
      </div>
    </div>
  )
}

function Messages() {
  return (
    <div className="flex flex-col gap-3">
      <div className={cn("flex items-center gap-3 border-b pb-3", LINE)}>
        <span
          className={cn(
            "flex size-9 items-center justify-center rounded-full font-bold",
            FILLED,
          )}
        >
          JC
        </span>
        <span>
          <span className="block font-semibold leading-tight">Jamie Chen</span>
          <span className="text-[13px]">Online</span>
        </span>
      </div>
      <span className={cn("max-w-[85%] self-start border px-3 py-2", LINE)}>
        Did the new colors make it into the release?
      </span>
      <span className={cn("max-w-[85%] self-end px-3 py-2", FILLED)}>
        Yes, and I can finally read the buttons.
      </span>
      <span className="self-end text-[13px]">Read 14:32</span>
      <span
        className={cn("mt-auto flex h-11 items-center border px-3", LINE)}
      >
        Write a message
        <span
          className={cn(
            "ml-auto flex size-7 items-center justify-center",
            FILLED,
          )}
        >
          <ArrowRight className="size-4" />
        </span>
      </span>
    </div>
  )
}

function Menu() {
  const items = [
    { icon: User, name: "Profile" },
    { icon: Folder, name: "Projects", count: 12, active: true },
    { icon: Bookmark, name: "Saved", count: 4 },
    { icon: Settings, name: "Settings" },
    { icon: Trash2, name: "Trash" },
  ]
  return (
    <div className="flex flex-col gap-5">
      <div className={cn("border py-1.5", LINE)}>
        {items.map(({ icon: Icon, name, count, active }) => (
          <span
            key={name}
            className={cn(
              "flex h-10 items-center gap-3 px-3 font-medium",
              active && FILLED,
            )}
          >
            <Icon className="size-4" />
            {name}
            <span className="ml-auto tabular-nums">{count}</span>
          </span>
        ))}
      </div>
      <div className="flex items-center justify-between">
        Quiet mode <Toggle />
      </div>
    </div>
  )
}

function Product() {
  return (
    <div className={cn("flex flex-col border", LINE)}>
      <div
        className={cn(
          "flex min-h-36 flex-1 items-center justify-center overflow-hidden",
          FILLED,
        )}
      >
        <Lamp />
      </div>
      <div className="p-4">
        <div className="flex items-start justify-between gap-3">
          <span className="text-base font-bold">Desk lamp</span>
          <Heart className="size-5" />
        </div>
        <div className="mt-1 flex items-center gap-1 text-[13px]">
          {[1, 2, 3, 4, 5].map((n) => (
            <Star
              key={n}
              className={cn("size-3.5", n < 5 && "fill-current")}
            />
          ))}
          <span className="ml-1">128 reviews</span>
        </div>
        <div className="mt-3 flex items-center justify-between">
          <span className="text-lg font-bold tabular-nums">$64</span>
          <span className={cn("flex items-center border", LINE)}>
            <Minus className="m-2 size-4" />
            <span className="w-6 text-center font-semibold">1</span>
            <Plus className="m-2 size-4" />
          </span>
        </div>
      </div>
    </div>
  )
}

function Lamp() {
  return (
    <svg viewBox="0 0 120 100" className="h-32" fill="currentColor">
      <path d="M34 90h40v6H34z" />
      <path
        d="M54 90 38 54l34-28"
        fill="none"
        stroke="currentColor"
        strokeWidth="4"
      />
      <circle cx="38" cy="54" r="5" />
      <path d="m64 14 14-8 28 36-46 4z" />
      <path d="M72 49a12 12 0 0 0 23-2z" />
    </svg>
  )
}

const BARS = [38, 52, 30, 64, 48, 80, 58, 92, 70, 100]

function Chart() {
  return (
    <div className="flex min-h-56 flex-col">
      <div className="flex items-baseline justify-between">
        <span className="text-base font-bold">Orders per day</span>
        <span className="text-[13px]">Sample data</span>
      </div>
      <div className="mt-1 mb-4 flex items-baseline gap-2">
        <span className="type-wide text-3xl tabular-nums">1,284</span>
        <span className="font-semibold">+12%</span>
      </div>
      <div className={cn("flex flex-1 items-end gap-1.5 border-b", LINE)}>
        {BARS.map((height) => (
          <span
            key={height}
            className="flex-1 bg-(--fg)"
            style={{ height: `${height}%` }}
          />
        ))}
      </div>
    </div>
  )
}

function Status() {
  return (
    <div className="flex flex-col gap-5">
      <div className={cn("flex gap-3 p-4", FILLED)}>
        <Info className="mt-0.5 size-4 shrink-0" />
        <span>
          <span className="block font-bold">Update available</span>
          Restart to install version 2.4.
        </span>
      </div>
      <div className={cn("flex gap-3 border p-4", LINE)}>
        <Check className="mt-0.5 size-4 shrink-0" />
        <span>
          <span className="block font-bold">Changes saved</span>
          Everyone on the team can see them.
        </span>
      </div>
      <div>
        <div className="mb-2 flex justify-between font-semibold">
          <span>Uploading photos</span>
          <span className="tabular-nums">68%</span>
        </div>
        <div className={cn("h-3 border", LINE)}>
          <div className="h-full w-[68%] bg-(--fg)" />
        </div>
      </div>
      <div className="flex items-center gap-1 font-semibold tabular-nums">
        <ChevronLeft className="mr-1 size-4" />
        {[1, 2, 3, 4].map((page) => (
          <span
            key={page}
            className={cn(
              "flex size-9 items-center justify-center",
              page === 2 && FILLED,
            )}
          >
            {page}
          </span>
        ))}
        <ChevronRight className="ml-1 size-4" />
      </div>
    </div>
  )
}

const ORDERS = [
  { id: "1042", customer: "Mara Lind", status: "Paid", total: "$128.00" },
  { id: "1041", customer: "Theo Park", status: "Open", total: "$64.00" },
  { id: "1040", customer: "Ines Costa", status: "Paid", total: "$212.50" },
]

function Orders() {
  const cell = "px-2 py-3 first:pl-4 last:pr-4 sm:first:pl-6 sm:last:pr-6"
  return (
    <table className={cn("w-full border-t text-left tabular-nums", LINE)}>
      <thead>
        <tr className={FILLED}>
          <th className={cell}>Order</th>
          <th className={cell}>Customer</th>
          <th className={cell}>Status</th>
          <th className={cn(cell, "text-right")}>Total</th>
        </tr>
      </thead>
      <tbody>
        {ORDERS.map((order) => (
          <tr key={order.id} className={cn("border-b", LINE)}>
            <td className={cn(cell, "underline underline-offset-4")}>
              {order.id}
            </td>
            <td className={cell}>{order.customer}</td>
            <td className={cell}>
              <span
                className={cn(
                  "border px-2 py-0.5 text-[13px] font-medium",
                  LINE,
                  order.status === "Paid" && FILLED,
                )}
              >
                {order.status}
              </span>
            </td>
            <td className={cn(cell, "text-right font-semibold")}>
              {order.total}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

/** The swapped pair at full width, because contrast works both ways. */
function Footer() {
  return (
    <div
      className={cn(
        "flex flex-wrap items-center justify-between gap-x-10 gap-y-5 px-4 py-8 sm:px-6",
        FILLED,
      )}
    >
      <span className="type-wide text-2xl leading-tight">
        And the other way around.
      </span>
      <span className="flex items-center gap-5 font-semibold">
        <span className="flex h-11 items-center bg-(--bg) px-5 text-(--fg)">
          Subscribe
        </span>
        <span className="underline underline-offset-4">Privacy</span>
      </span>
    </div>
  )
}
