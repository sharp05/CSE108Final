import { cn } from '@/lib/utils';

export function ErrorMessage({ children, className }) {
  if (!children) return null;
  return (
    <p role="alert" className={cn('text-alert font-medium', className)}>
      {children}
    </p>
  );
}

export function EmptyState({ title, children }) {
  return (
    <div className="border-line flex flex-col items-start gap-4 border-y py-12">
      <p className="poster text-4xl">{title}</p>
      {children}
    </div>
  );
}
