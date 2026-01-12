/**
 * Button Component - Premium Pill Buttons
 * ShadCN-inspired with Framer Motion animations
 */
import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from 'react'
import { motion, type HTMLMotionProps } from 'framer-motion'
import { cn } from '../../utils/motion'

const buttonVariants = {
    primary: 'bg-gradient-to-r from-accent to-accent-light text-white shadow-sm hover:shadow-glow',
    secondary: 'bg-surface border border-border text-text hover:bg-background hover:border-accent/30',
    ghost: 'bg-transparent text-text-secondary hover:bg-background hover:text-text',
    danger: 'bg-danger text-white hover:bg-danger/90',
    outline: 'bg-transparent border border-accent/30 text-accent hover:bg-accent-soft',
}

const buttonSizes = {
    sm: 'px-4 py-2 text-sm',
    md: 'px-5 py-2.5 text-sm',
    lg: 'px-6 py-3 text-base',
    icon: 'p-2.5',
}

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: keyof typeof buttonVariants
    size?: keyof typeof buttonSizes
    children?: ReactNode
    isLoading?: boolean
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
    ({ className, variant = 'primary', size = 'md', children, disabled, isLoading, ...props }, ref) => {
        return (
            <motion.button
                ref={ref}
                whileHover={disabled ? {} : { y: -2 }}
                whileTap={disabled ? {} : { scale: 0.97 }}
                transition={{ type: 'spring', stiffness: 500, damping: 20 }}
                className={cn(
                    'inline-flex items-center justify-center gap-2 rounded-full font-medium',
                    'transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-accent/30',
                    'disabled:opacity-50 disabled:pointer-events-none',
                    buttonVariants[variant],
                    buttonSizes[size],
                    className
                )}
                disabled={disabled || isLoading}
                {...(props as HTMLMotionProps<'button'>)}
            >
                {isLoading ? (
                    <motion.span
                        animate={{ rotate: 360 }}
                        transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                        className="w-4 h-4 border-2 border-current border-t-transparent rounded-full"
                    />
                ) : null}
                {children}
            </motion.button>
        )
    }
)

Button.displayName = 'Button'
