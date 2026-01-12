/**
 * Badge Component - Status and Category Pills
 * Light theme with soft backgrounds
 */
import { forwardRef, type HTMLAttributes } from 'react'
import { cn } from '../../utils/motion'

const badgeVariants = {
    default: 'bg-background text-text-secondary border-border',
    success: 'bg-accent-soft text-accent border-accent/20',
    danger: 'bg-danger-soft text-danger border-danger/20',
    warning: 'bg-warning-soft text-warning border-warning/20',
    info: 'bg-info-soft text-info border-info/20',
    environmental: 'bg-accent-soft text-accent border-accent/20',
    social: 'bg-info-soft text-info border-info/20',
    governance: 'bg-purple-50 text-purple-600 border-purple-200',
}

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
    variant?: keyof typeof badgeVariants
}

export const Badge = forwardRef<HTMLSpanElement, BadgeProps>(
    ({ className, variant = 'default', ...props }, ref) => (
        <span
            ref={ref}
            className={cn(
                'inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium border',
                badgeVariants[variant],
                className
            )}
            {...props}
        />
    )
)

Badge.displayName = 'Badge'

// Helper functions
export const getStatusVariant = (status: string): keyof typeof badgeVariants => {
    const statusMap: Record<string, keyof typeof badgeVariants> = {
        APPROVED: 'success',
        COMPLIANT: 'success',
        REJECTED: 'danger',
        NON_COMPLIANT: 'danger',
        PENDING: 'warning',
        REQUIRES_REVIEW: 'warning',
        DATA_MISSING: 'info',
    }
    return statusMap[status?.toUpperCase()] || 'default'
}

export const getCategoryVariant = (category: string): keyof typeof badgeVariants => {
    const categoryMap: Record<string, keyof typeof badgeVariants> = {
        Environmental: 'environmental',
        Social: 'social',
        Governance: 'governance',
    }
    return categoryMap[category] || 'default'
}
