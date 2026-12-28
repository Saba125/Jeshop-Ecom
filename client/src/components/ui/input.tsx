import * as React from 'react';

import { cn } from '@/lib/utils';
import type { LucideIcon } from 'lucide-react';

interface InputProps extends React.ComponentProps<'input'> {
    icon?: LucideIcon;
}

function Input({ className, type, icon: Icon, ...props }: InputProps) {
    const input = (
        <input
            type={type}
            data-slot="input"
            className={cn(
                // squared look: small radius (rounded-sm = 4px, use rounded-none for fully square), flat, taller
                'h-10 w-full min-w-0 rounded-sm border border-input bg-transparent px-3.5 py-1 text-base outline-none transition-[color,box-shadow,border-color]',
                'placeholder:text-muted-foreground selection:bg-primary selection:text-primary-foreground dark:bg-input/30 md:text-sm',
                'file:inline-flex file:h-7 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground',
                'hover:border-foreground/30',
                'focus-visible:border-primary focus-visible:ring-[3px] focus-visible:ring-primary/15',
                'aria-invalid:border-destructive aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40',
                'disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50',
                Icon && 'pr-10',
                className
            )}
            {...props}
        />
    );

    // No icon: render the bare input so it behaves exactly like a normal <input> in any layout
    if (!Icon) return input;

    return (
        <div className="relative w-full">
            {input}
            <Icon className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        </div>
    );
}

export { Input };