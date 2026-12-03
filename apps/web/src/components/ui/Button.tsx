import type { ButtonHTMLAttributes } from 'react';
import { cn } from '../../lib/cn';

type Props = ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'ghost' };

export function Button({ variant = 'primary', className, type = 'button', ...props }: Props) {
  return <button type={type} className={cn(variant === 'primary' ? 'btn-primary' : 'btn-ghost', className)} {...props} />;
}
