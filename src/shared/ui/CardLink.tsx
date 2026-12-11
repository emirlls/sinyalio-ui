import { Link, type LinkProps } from 'react-router';
import { cn } from '@/shared/lib/cn';

/** A card that opens something: it lifts a little and its border takes the brand colour on hover. */
export const CardLink = ({ className, ...props }: LinkProps) => (
  <Link
    className={cn(
      'tile group block transition-[transform,box-shadow,border-color] duration-200 hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-pop focus-visible:border-primary/40',
      className,
    )}
    {...props}
  />
);
