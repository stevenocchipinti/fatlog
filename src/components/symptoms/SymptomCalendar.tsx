import type { LocalDate } from "@/types"

import MonthCalendar, { LegendItem } from "@/components/MonthCalendar"
import { fromLocalDate } from "@/lib/localDate"
import { cn } from "@/lib/utils"

import type { ReactNode } from "react"

import type { CalendarDay } from "@/components/MonthCalendar"
import type { SymptomBar, SymptomDay } from "@/lib/symptoms"
import type { SymptomEpisode } from "@/types"

/**
 * Different symptoms beyond this are summarised as "+n" so a cell never
 * overflows. Repeats of one symptom share a marker with a count.
 */
const MAX_MARKERS = 2

/** Overlapping episodes beyond this aren't drawn; the day's list still has them. */
const MAX_LANES = 2

type SymptomCalendarProps = {
  /** Any day in the month being shown. */
  month: LocalDate
  onMonthChange: (month: LocalDate) => void
  selected: LocalDate
  onSelect: (date: LocalDate) => void
  today: LocalDate
  /** Each day that has symptoms, from `symptomDays`. */
  days: ReadonlyMap<LocalDate, SymptomDay>
}

/**
 * A month of symptoms. A one-off shows as its emoji, or a dot if it has none,
 * on its day. An episode that lasted a while shows as a bar running along the
 * bottom of every day it covers, rounded where it starts and ends, plus its
 * emoji (if it has one) on the day it started. An ongoing episode's bar fades
 * out at today instead of ending.
 */
export default function SymptomCalendar({
  days,
  ...calendar
}: SymptomCalendarProps) {
  return (
    <MonthCalendar
      {...calendar}
      renderDay={date => symptomDay(date, days.get(date))}
      legend={
        <>
          <LegendItem swatch={<span className={cn(DOT, "size-2")} />}>
            One-off
          </LegendItem>
          <LegendItem
            swatch={<span className="h-1.5 w-5 rounded-full bg-rose-500" />}
          >
            Lasted a while
          </LegendItem>
          <LegendItem
            swatch={<span className={cn("w-5 rounded-l-full", ONGOING_END)} />}
          >
            Ongoing
          </LegendItem>
        </>
      }
    />
  )
}

const DOT = "rounded-full bg-rose-500"
const ONGOING_END = "h-1.5 bg-linear-to-r from-rose-500 from-35% to-transparent"

const symptomDay = (date: LocalDate, day?: SymptomDay): CalendarDay => {
  if (!day) return { summary: "nothing recorded" }

  const markers = day.episodes.filter(
    episode =>
      day.oneOffs.includes(episode) ||
      (episode.emoji &&
        day.bars.some(bar => bar?.episode === episode && bar.startsHere)),
  )
  const groups = groupBySymptom(markers)
  const overflow = groups.length > MAX_MARKERS
  const shown = overflow ? MAX_MARKERS - 1 : groups.length
  const hidden = groups.slice(shown).reduce((sum, { count }) => sum + count, 0)
  const weekday = fromLocalDate(date).getDay()

  return {
    summary: day.episodes
      .map(({ symptom, end }) =>
        end === undefined ? `${symptom} (ongoing)` : symptom,
      )
      .join(", "),
    content: shown > 0 && (
      <span
        aria-hidden
        className="flex items-center justify-center gap-0.5 pt-1"
      >
        {groups.slice(0, shown).map(({ episode, count }) => (
          <span key={episode.id} className="flex items-center">
            <Marker episode={episode} />
            {count > 1 && <Count>×{count}</Count>}
          </span>
        ))}
        {overflow && <Count>+{hidden}</Count>}
      </span>
    ),
    overlay: day.bars.length > 0 && (
      <span
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-1.5 flex flex-col-reverse gap-0.5"
      >
        {Array.from({ length: MAX_LANES }, (_, lane) => (
          <Bar
            key={lane}
            bar={day.bars[lane]}
            isMonday={weekday === 1}
            isSunday={weekday === 0}
          />
        ))}
      </span>
    ),
  }
}

/**
 * The markers grouped by symptom (names ignoring case, plus emoji), in the
 * order each symptom first appears, each with how many times it shows.
 */
const groupBySymptom = (markers: SymptomEpisode[]) => {
  const groups = new Map<string, { episode: SymptomEpisode; count: number }>()
  for (const episode of markers) {
    const key = `${episode.symptom.trim().toLowerCase()}\u0000${episode.emoji ?? ""}`
    const group = groups.get(key)
    if (group) group.count++
    else groups.set(key, { episode, count: 1 })
  }
  return [...groups.values()]
}

function Count({ children }: { children: ReactNode }) {
  return (
    <span className="text-[8px] leading-none font-bold tracking-tighter text-rose-600 dark:text-rose-400">
      {children}
    </span>
  )
}

/** An episode's emoji, or the default dot when it has none. */
function Marker({ episode }: { episode: SymptomEpisode }) {
  if (!episode.emoji) return <span className={cn(DOT, "size-1.5")} />
  return <span className="text-[10px] leading-none">{episode.emoji}</span>
}

/**
 * One day's stretch of an episode's bar. Mid-run it reaches across the gap to
 * the neighbouring days so the run reads as one line, stopping at the edges
 * of the week.
 */
function Bar({
  bar,
  isMonday,
  isSunday,
}: {
  bar: SymptomBar | undefined
  isMonday: boolean
  isSunday: boolean
}) {
  if (!bar) return <span className="h-1.5" />
  const ongoing = bar.episode.end === undefined
  return (
    <span
      data-bar={
        bar.endsHere && ongoing
          ? "ongoing"
          : bar.startsHere && bar.endsHere
            ? "whole"
            : bar.startsHere
              ? "start"
              : bar.endsHere
                ? "end"
                : "middle"
      }
      className={cn(
        bar.endsHere && ongoing ? ONGOING_END : "h-1.5 bg-rose-500",
        bar.startsHere ? "ml-1.5 rounded-l-full" : !isMonday && "-ml-0.5",
        bar.endsHere
          ? cn("mr-1.5", !ongoing && "rounded-r-full")
          : !isSunday && "-mr-1",
      )}
    />
  )
}
