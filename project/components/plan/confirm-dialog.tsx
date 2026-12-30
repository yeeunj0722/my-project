'use client'

import { AlertDialog } from '@base-ui/react/alert-dialog'
import { ActionButton } from './action-button'

type ConfirmDialogProps = {
  open: boolean
  title: string
  description?: string
  confirmLabel: string
  onConfirm: () => void
  onCancel: () => void
}

/** 지우면 되돌릴 수 없는 일을 하기 전에 한 번 묻는다. */
export function ConfirmDialog({ open, title, description, confirmLabel, onConfirm, onCancel }: ConfirmDialogProps) {
  return (
    <AlertDialog.Root open={open} onOpenChange={(next) => !next && onCancel()}>
      <AlertDialog.Portal>
        <AlertDialog.Backdrop className="fixed inset-0 z-20 bg-backdrop" />
        <AlertDialog.Popup className="fixed top-1/2 left-1/2 z-30 flex w-[calc(100%-2rem)] max-w-[400px] -translate-1/2 flex-col gap-6 rounded-lg border border-border bg-card p-6 focus-visible:outline-none">
          <div className="flex flex-col gap-1 text-center">
            <AlertDialog.Title className="text-lg font-bold">{title}</AlertDialog.Title>
            {description && (
              <AlertDialog.Description className="text-base text-muted-foreground">{description}</AlertDialog.Description>
            )}
          </div>
          <div className="grid grid-cols-2 gap-3">
            <AlertDialog.Close render={<ActionButton variant="secondary" />}>취소</AlertDialog.Close>
            <ActionButton onClick={onConfirm}>{confirmLabel}</ActionButton>
          </div>
        </AlertDialog.Popup>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  )
}
