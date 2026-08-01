"use client"

import { useState } from "react"
import { Camera, Download, Trash2 } from "lucide-react"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { ConfirmDialog } from "@/components/shared/confirm-dialog"
import { cn } from "@/lib/utils"
import { formatDate } from "@/lib/format"
import { deleteMeterImage } from "../actions"
import type { MeterImage } from "../queries"

export function MeterImageViewer({
  images,
  tenantId,
  size = "sm",
  isReadOnly = false,
}: {
  images: MeterImage[]
  tenantId: string
  size?: "sm" | "lg"
  isReadOnly?: boolean
}) {
  const [open, setOpen] = useState<MeterImage | null>(null)

  if (images.length === 0) return null

  return (
    <>
      <div className="mt-3 flex flex-wrap gap-2">
        {images.map((image) => (
          <button
            key={image.id}
            type="button"
            onClick={() => setOpen(image)}
            className={cn(
              "flex items-center justify-center overflow-hidden rounded-lg border bg-muted",
              size === "lg" ? "size-24" : "size-16"
            )}
          >
            {image.url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={image.url}
                alt={`Meter ${image.image_type}`}
                className="h-full w-full object-cover"
              />
            ) : (
              <Camera className="size-6 text-muted-foreground" />
            )}
          </button>
        ))}
      </div>

      <Dialog open={!!open} onOpenChange={(v) => !v && setOpen(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="capitalize">
              Meter Photo — {open?.image_type}
            </DialogTitle>
            {open?.captured_at ? (
              <p className="text-sm text-muted-foreground">
                Taken {formatDate(open.captured_at)}
              </p>
            ) : null}
          </DialogHeader>
          {open?.url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={open.url}
              alt={`Meter ${open.image_type}`}
              className="w-full rounded-xl border object-contain"
            />
          ) : (
            <div className="flex h-48 items-center justify-center rounded-xl border text-sm text-muted-foreground">
              Preview unavailable
            </div>
          )}
          <div className="flex gap-2">
            {open?.url ? (
              <Button asChild variant="outline" className="h-11 flex-1">
                <a href={open.url} download target="_blank" rel="noreferrer">
                  <Download className="size-4" /> Download
                </a>
              </Button>
            ) : null}
            {open && !isReadOnly ? (
              <ConfirmDialog
                trigger={
                  <Button variant="outline" className="h-11 flex-1 text-destructive">
                    <Trash2 className="size-4" /> Delete
                  </Button>
                }
                title="Delete photo?"
                description="This meter photo will be permanently removed."
                confirmLabel="Delete"
                destructive
                onConfirm={async () => {
                  await deleteMeterImage(open.id, open.storage_path, tenantId)
                  setOpen(null)
                }}
              />
            ) : null}
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
}
