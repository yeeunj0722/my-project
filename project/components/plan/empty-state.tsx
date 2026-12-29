import { ActionButton } from './action-button'

type EmptyStateProps = {
  message: string
  actionLabel: string
  onAction: () => void
}

export function EmptyState({ message, actionLabel, onAction }: EmptyStateProps) {
  return (
    <div className="flex flex-col gap-8 pt-24">
      <h1 className="text-center text-lg font-bold">{message}</h1>
      <ActionButton onClick={onAction}>{actionLabel}</ActionButton>
    </div>
  )
}
