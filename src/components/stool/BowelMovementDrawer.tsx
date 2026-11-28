import { useState } from "react"

import type { BowelMovement, LocalDate, NewBowelMovement } from "@/types"

import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { BRISTOL_TYPES, bristolZone } from "@/lib/bowelMovements"
import BristolIcon from "@/components/stool/BristolIcon"
import { ZONE_STYLES } from "@/components/stool/zoneStyles"
import {
  fromDateTimeLocalValue,
  toDateTimeLocalValue,
} from "@/lib/dateTimeLocal"
import { nowOnLocalDate } from "@/lib/localDate"
import { cn } from "@/lib/utils"

type BowelMovementDrawerProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  /** The bowel movement being edited; absent when recording a new one. */
  editing?: BowelMovement
  /** The day a new bowel movement defaults to, at the current time of day. */
  date: LocalDate
  onSubmit: (bowelMovement: NewBowelMovement) => void
  onDelete: (bowelMovement: BowelMovement) => void
}

/**
 * Records or edits a bowel movement: when it happened (defaulting to now on the
 * selected day), its Bristol type from seven large options, and an optional
 * note. Editing also offers a confirmed delete.
 */
export default function BowelMovementDrawer({
  open,
  onOpenChange,
  ...formProps
}: BowelMovementDrawerProps) {
  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent className="max-h-[92dvh]">
        {/* The content only mounts while the drawer is open, so each opening
            starts the form afresh. */}
        <BowelMovementForm {...formProps} />
      </DrawerContent>
    </Drawer>
  )
}

/** Starts from the edited movement, or from "now" on `date` with nothing chosen. */
function BowelMovementForm({
  editing,
  date,
  onSubmit,
  onDelete,
}: Pick<
  BowelMovementDrawerProps,
  "editing" | "date" | "onSubmit" | "onDelete"
>) {
  const [time, setTime] = useState(() =>
    toDateTimeLocalValue(editing ? editing.timestamp : nowOnLocalDate(date)),
  )
  const [bristolType, setBristolType] = useState(editing?.bristolType)
  const [note, setNote] = useState(editing?.note ?? "")

  const timestamp = fromDateTimeLocalValue(time)
  const valid = timestamp !== undefined && bristolType !== undefined

  return (
    <form
      className="mx-auto flex min-h-0 w-full max-w-sm flex-col"
      onSubmit={event => {
        event.preventDefault()
        if (!valid) return
        onSubmit({ timestamp, bristolType, note })
      }}
    >
      <DrawerHeader className="pb-2">
        <DrawerTitle>{editing ? "Edit" : "Record"} bowel movement</DrawerTitle>
        <DrawerDescription>
          Pick the type on the Bristol stool chart.
        </DrawerDescription>
      </DrawerHeader>

      <div className="min-h-0 space-y-3 overflow-y-auto p-4" data-vaul-no-drag>
        <div className="space-y-1.5">
          <Label htmlFor="stool-time">When</Label>
          <Input
            id="stool-time"
            type="datetime-local"
            value={time}
            onChange={event => setTime(event.target.value)}
          />
        </div>

        <fieldset className="space-y-1.5">
          <legend className="mb-1.5 text-sm font-medium">Type</legend>
          {BRISTOL_TYPES.map(info => {
            const zone = ZONE_STYLES[bristolZone(info.type)]
            return (
              <label key={info.type} className="block cursor-pointer">
                <input
                  type="radio"
                  name="bristol-type"
                  value={info.type}
                  checked={bristolType === info.type}
                  onChange={() => setBristolType(info.type)}
                  className="peer sr-only"
                />
                <span
                  className={cn(
                    "flex items-center gap-3 rounded-xl border p-2.5 transition-colors",
                    zone.checked,
                    "peer-focus-visible:ring-ring peer-focus-visible:ring-2",
                  )}
                >
                  <span
                    className={cn(
                      "w-6 text-center text-lg font-semibold tabular-nums",
                      zone.text,
                    )}
                  >
                    {info.type}
                  </span>
                  <BristolIcon type={info.type} className="!size-7 shrink-0" />
                  <span className="flex-1">
                    <span className="block text-sm font-medium">
                      {info.looksLike}
                    </span>
                    <span className="text-muted-foreground block text-xs">
                      {info.description}
                    </span>
                  </span>
                </span>
              </label>
            )
          })}
        </fieldset>

        <div className="space-y-1.5">
          <Label htmlFor="stool-note">Note (optional)</Label>
          <Input
            id="stool-note"
            value={note}
            onChange={event => setNote(event.target.value)}
          />
        </div>
      </div>

      <DrawerFooter className="pt-2">
        <Button disabled={!valid}>Save</Button>
        {editing && (
          <Button
            type="button"
            variant="outline"
            className="text-destructive"
            onClick={() => {
              if (
                window.confirm(
                  "Are you sure you want to delete this bowel movement?",
                )
              ) {
                onDelete(editing)
              }
            }}
          >
            Delete
          </Button>
        )}
        <DrawerClose asChild>
          <Button type="button" variant="outline">
            Cancel
          </Button>
        </DrawerClose>
      </DrawerFooter>
    </form>
  )
}
