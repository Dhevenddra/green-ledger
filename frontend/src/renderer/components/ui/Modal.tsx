/**
 * Modal Component - ShadCN-style Dialog
 * Radix Dialog with Framer Motion animations
 */
import { type ReactNode } from 'react'
import * as Dialog from '@radix-ui/react-dialog'
import { motion, AnimatePresence } from 'framer-motion'
import { X } from 'lucide-react'
import { cn, modalVariants, modalOverlay } from '../../utils/motion'

export interface ModalProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    title?: string
    description?: string
    children: ReactNode
    className?: string
    size?: 'sm' | 'md' | 'lg' | 'xl'
}

const modalSizes = {
    sm: 'max-w-sm',
    md: 'max-w-md',
    lg: 'max-w-lg',
    xl: 'max-w-xl',
}

export function Modal({
    open,
    onOpenChange,
    title,
    description,
    children,
    className,
    size = 'md',
}: ModalProps) {
    return (
        <Dialog.Root open={open} onOpenChange={onOpenChange}>
            <AnimatePresence>
                {open && (
                    <Dialog.Portal forceMount>
                        <Dialog.Overlay asChild>
                            <motion.div
                                variants={modalOverlay}
                                initial="initial"
                                animate="animate"
                                exit="exit"
                                className="fixed inset-0 bg-text/20 backdrop-blur-sm z-50"
                            />
                        </Dialog.Overlay>
                        <Dialog.Content asChild>
                            <motion.div
                                variants={modalVariants}
                                initial="initial"
                                animate="animate"
                                exit="exit"
                                className={cn(
                                    'fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2',
                                    'w-full bg-surface rounded-card border border-border shadow-float z-50',
                                    'focus:outline-none',
                                    modalSizes[size],
                                    className
                                )}
                            >
                                {(title || description) && (
                                    <div className="p-6 border-b border-border">
                                        {title && (
                                            <Dialog.Title className="text-h3 text-text font-semibold">
                                                {title}
                                            </Dialog.Title>
                                        )}
                                        {description && (
                                            <Dialog.Description className="text-small text-text-secondary mt-1">
                                                {description}
                                            </Dialog.Description>
                                        )}
                                    </div>
                                )}
                                <div className="p-6">{children}</div>
                                <Dialog.Close asChild>
                                    <button
                                        className="absolute top-4 right-4 p-2 rounded-lg text-text-muted hover:text-text hover:bg-background transition-colors"
                                        aria-label="Close"
                                    >
                                        <X className="w-4 h-4" />
                                    </button>
                                </Dialog.Close>
                            </motion.div>
                        </Dialog.Content>
                    </Dialog.Portal>
                )}
            </AnimatePresence>
        </Dialog.Root>
    )
}
