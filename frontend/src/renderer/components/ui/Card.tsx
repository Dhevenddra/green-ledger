/**
 * Card Component - Premium Cards with Soft Shadows
 * ShadCN-inspired with hover lift effect
 */
import { forwardRef, type HTMLAttributes, type ReactNode } from 'react'
import { motion, type HTMLMotionProps } from 'framer-motion'
import { cn } from '../../utils/motion'

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
    hoverable?: boolean
    gradient?: boolean
    children?: ReactNode
}

export const Card = forwardRef<HTMLDivElement, CardProps>(
    ({ className, hoverable = false, gradient = false, children, ...props }, ref) => {
        const Component = hoverable ? motion.div : 'div'
        const motionProps = hoverable
            ? {
                whileHover: { y: -4, boxShadow: '0 8px 30px rgba(0, 0, 0, 0.12)' },
                transition: { type: 'spring', stiffness: 400, damping: 20 },
            }
            : {}

        return (
            <Component
                ref={ref}
                className={cn(
                    'bg-surface rounded-card border border-border shadow-card',
                    'transition-all duration-200',
                    hoverable && 'cursor-pointer',
                    className
                )}
                {...motionProps}
                {...(props as HTMLMotionProps<'div'>)}
            >
                {gradient && (
                    <div className="h-1 rounded-t-card bg-gradient-to-r from-accent to-accent-light" />
                )}
                {children}
            </Component>
        )
    }
)

Card.displayName = 'Card'

// Card Header
export const CardHeader = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(
    ({ className, ...props }, ref) => (
        <div
            ref={ref}
            className={cn('p-6 border-b border-border', className)}
            {...props}
        />
    )
)
CardHeader.displayName = 'CardHeader'

// Card Title
export const CardTitle = forwardRef<HTMLHeadingElement, HTMLAttributes<HTMLHeadingElement>>(
    ({ className, ...props }, ref) => (
        <h3
            ref={ref}
            className={cn('text-h3 text-text font-semibold', className)}
            {...props}
        />
    )
)
CardTitle.displayName = 'CardTitle'

// Card Description
export const CardDescription = forwardRef<HTMLParagraphElement, HTMLAttributes<HTMLParagraphElement>>(
    ({ className, ...props }, ref) => (
        <p
            ref={ref}
            className={cn('text-small text-text-secondary mt-1', className)}
            {...props}
        />
    )
)
CardDescription.displayName = 'CardDescription'

// Card Content
export const CardContent = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(
    ({ className, ...props }, ref) => (
        <div ref={ref} className={cn('p-6', className)} {...props} />
    )
)
CardContent.displayName = 'CardContent'

// Card Footer
export const CardFooter = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(
    ({ className, ...props }, ref) => (
        <div
            ref={ref}
            className={cn('p-6 pt-0 flex items-center gap-3', className)}
            {...props}
        />
    )
)
CardFooter.displayName = 'CardFooter'
