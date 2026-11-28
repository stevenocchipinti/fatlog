import type {
  BowelMovement,
  BristolType,
  LocalDate,
  NewBowelMovement,
} from "@/types"
import { toLocalDate } from "@/lib/localDate"

export type BristolTypeInfo = {
  type: BristolType
  /** A friendly name for what it looks like, e.g. "Rabbit droppings". */
  looksLike: string
  description: string
}

/**
 * The Bristol stool chart, from 1 (separate hard lumps) to 7 (entirely
 * liquid), in the children's wording ("Choose your poo!").
 */
export const BRISTOL_TYPES: readonly BristolTypeInfo[] = [
  {
    type: 1,
    looksLike: "Rabbit droppings",
    description: "Separate hard lumps, like nuts (hard to pass)",
  },
  {
    type: 2,
    looksLike: "Bunch of grapes",
    description: "Sausage-shaped but lumpy",
  },
  {
    type: 3,
    looksLike: "Corn on the cob",
    description: "Like a sausage, but with cracks on the surface",
  },
  {
    type: 4,
    looksLike: "Sausage",
    description: "Like a sausage or snake, smooth and soft",
  },
  {
    type: 5,
    looksLike: "Chicken nuggets",
    description: "Soft blobs with clear-cut edges (passed easily)",
  },
  {
    type: 6,
    looksLike: "Porridge",
    description: "Fluffy, mushy pieces with ragged edges",
  },
  {
    type: 7,
    looksLike: "Gravy",
    description: "Watery, no solid pieces, entirely liquid",
  },
]

/** A bowel movement as stored at `/bowelMovements/<profileId>/<id>`. */
export type StoredBowelMovement = {
  timestamp: number
  bristolType: BristolType
  note?: string
}

export const parseBowelMovement = (
  id: string,
  record: StoredBowelMovement,
): BowelMovement => ({
  id,
  timestamp: record.timestamp,
  bristolType: record.bristolType,
  ...(record.note ? { note: record.note } : {}),
})

/** The record to store: the database rejects `undefined`, so a blank note is omitted. */
export const toBowelMovementRecord = ({
  timestamp,
  bristolType,
  note,
}: NewBowelMovement): StoredBowelMovement => {
  const trimmedNote = note?.trim()
  return {
    timestamp,
    bristolType,
    ...(trimmedNote ? { note: trimmedNote } : {}),
  }
}

export type BowelMovementDay = {
  date: LocalDate
  movements: BowelMovement[]
}

/** Movements grouped by the device's local day, newest day first and newest movement first within a day. */
export const groupByLocalDay = (
  movements: readonly BowelMovement[],
): BowelMovementDay[] => {
  const days = new Map<LocalDate, BowelMovement[]>()
  for (const movement of [...movements].sort(
    (a, b) => b.timestamp - a.timestamp,
  )) {
    const date = toLocalDate(new Date(movement.timestamp))
    days.set(date, [...(days.get(date) ?? []), movement])
  }
  return [...days].map(([date, dayMovements]) => ({
    date,
    movements: dayMovements,
  }))
}

/**
 * Where a Bristol type sits on the chart: 1–2 hard (constipated), 3–4 ideal,
 * 5–7 loose.
 */
export type BristolZone = "hard" | "ideal" | "loose"

export const bristolZone = (type: BristolType): BristolZone =>
  type <= 2 ? "hard" : type <= 4 ? "ideal" : "loose"
