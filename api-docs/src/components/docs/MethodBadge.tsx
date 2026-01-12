'use client'

import { cn } from '@/lib/utils'

interface MethodBadgeProps {
    method: string
    className?: string
}

export function MethodBadge({ method, className }: MethodBadgeProps) {
    const m = method.toUpperCase()

    return (
        <span
            className={cn(
                'inline-flex items-center px-2 py-0.5 rounded text-xs font-bold uppercase tracking-wide',
                `method-${method.toLowerCase()}`,
                className
            )}
        >
            {m}
        </span>
    )
}
