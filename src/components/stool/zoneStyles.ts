import type { BristolZone } from "@/lib/bowelMovements"

/**
 * How each Bristol zone is coloured wherever Bristol types appear: green for
 * ideal, red for hard and brown for loose, so the two extremes are easy to
 * tell apart. Written out in full so Tailwind sees every class.
 */
export const ZONE_STYLES: Record<
  BristolZone,
  { chip: string; text: string; checked: string }
> = {
  hard: {
    chip: "bg-red-600",
    text: "text-red-600 dark:text-red-500",
    checked: "peer-checked:border-red-600 peer-checked:bg-red-600/10",
  },
  ideal: {
    chip: "bg-emerald-600",
    text: "text-emerald-600 dark:text-emerald-500",
    checked: "peer-checked:border-emerald-600 peer-checked:bg-emerald-600/10",
  },
  loose: {
    chip: "bg-amber-800",
    text: "text-amber-800 dark:text-amber-600",
    checked: "peer-checked:border-amber-800 peer-checked:bg-amber-800/10",
  },
}
