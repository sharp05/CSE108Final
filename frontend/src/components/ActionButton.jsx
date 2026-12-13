import { Link } from 'react-router-dom';
import { Button } from '@/components/animate-ui/primitives/buttons/button';
import { cn } from '@/lib/utils';

const STYLES = {
  primary: 'bg-tape text-ink',
  outline: 'border border-line text-paper hover:border-paper',
  danger: 'border border-alert text-alert',
};

// The site's one button style. Pass `to` to make it a link.
export default function ActionButton({ variant = 'primary', className, to, children, ...props }) {
  const classes = cn(
    'inline-flex min-h-11 items-center justify-center gap-2 rounded-sm px-5 py-2.5 text-base font-bold transition-colors',
    'disabled:cursor-not-allowed disabled:opacity-50',
    STYLES[variant],
    className,
  );

  if (to) {
    return (
      <Button asChild hoverScale={1.03} tapScale={0.97} className={classes} {...props}>
        <Link to={to}>{children}</Link>
      </Button>
    );
  }
  return (
    <Button type="button" hoverScale={props.disabled ? 1 : 1.03} tapScale={0.97} className={classes} {...props}>
      {children}
    </Button>
  );
}
