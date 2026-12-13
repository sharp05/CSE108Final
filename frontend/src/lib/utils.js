import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

// Joins class names. Animate UI components import this.
export function cn(...inputs) {
  return twMerge(clsx(inputs));
}
