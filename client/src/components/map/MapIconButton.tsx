import type { ComponentProps, ReactNode } from 'react';
import { Button } from '@/components/ui/button';

interface MapIconButtonProps extends Omit<ComponentProps<typeof Button>, 'aria-label'> {
  label: string;
  pressed?: boolean;
  children: ReactNode;
}

/** Shared accessible boundary for icon-only actions in the floating map controls. */
export function MapIconButton({ label, pressed, children, ...props }: MapIconButtonProps) {
  return (
    <Button {...props} aria-label={label} aria-pressed={pressed}>
      {children}
    </Button>
  );
}
