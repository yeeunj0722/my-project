import { cn } from '@/lib/utils'

type ActionButtonProps = React.ComponentProps<'button'> & {
  variant?: 'primary' | 'secondary'
}

export function ActionButton({ variant = 'primary', className, type = 'button', ...props }: ActionButtonProps) {
  return (
    <button
      type={type}
      className={cn(
        'flex min-h-13 w-full items-center justify-center gap-2 rounded-md px-4 text-base font-bold transition-colors',
        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground',
        variant === 'primary'
          ? 'bg-highlight text-highlight-foreground active:bg-highlight-pressed'
          : 'border border-input bg-card text-foreground hover:bg-muted active:bg-muted',
        className,
      )}
      {...props}
    />
  )
}
