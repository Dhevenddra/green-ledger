/**
 * Motion Utilities - Premium Framer Motion Variants
 * GreenLedger Light Theme Design System
 */
import { type Variants } from 'framer-motion'
import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

// Class name merger utility
export function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs))
}

// ===== Page Transitions =====
export const pageVariants: Variants = {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: -10 },
}

export const pageTransition = {
    type: 'spring',
    stiffness: 300,
    damping: 30,
}

// ===== Staggered Children =====
export const staggerContainer: Variants = {
    initial: {},
    animate: {
        transition: {
            staggerChildren: 0.08,
            delayChildren: 0.1,
        },
    },
}

export const staggerItem: Variants = {
    initial: { opacity: 0, y: 15 },
    animate: {
        opacity: 1,
        y: 0,
        transition: {
            type: 'spring',
            stiffness: 400,
            damping: 25,
        },
    },
}

// ===== Card Animations =====
export const cardHover: Variants = {
    rest: {
        y: 0,
        boxShadow: '0 1px 3px rgba(0, 0, 0, 0.05), 0 1px 2px rgba(0, 0, 0, 0.1)',
    },
    hover: {
        y: -4,
        boxShadow: '0 4px 20px rgba(0, 0, 0, 0.08), 0 2px 4px rgba(0, 0, 0, 0.04)',
        transition: { type: 'spring', stiffness: 400, damping: 20 },
    },
}

export const cardTap: Variants = {
    tap: { scale: 0.98 },
}

// ===== Button Animations =====
export const buttonHover: Variants = {
    rest: { y: 0 },
    hover: {
        y: -2,
        transition: { type: 'spring', stiffness: 500, damping: 20 },
    },
}

export const buttonTap: Variants = {
    tap: { scale: 0.97 },
}

export const buttonGlow: Variants = {
    rest: { boxShadow: '0 0 0 rgba(34, 197, 94, 0)' },
    hover: {
        boxShadow: '0 0 20px rgba(34, 197, 94, 0.3)',
        transition: { duration: 0.2 },
    },
}

// ===== Sidebar Animations =====
export const sidebarItemVariants: Variants = {
    initial: { x: -20, opacity: 0 },
    animate: {
        x: 0,
        opacity: 1,
        transition: { type: 'spring', stiffness: 400, damping: 25 },
    },
    active: {
        backgroundColor: 'rgba(34, 197, 94, 0.08)',
        color: '#22C55E',
    },
}

export const sidebarHighlight: Variants = {
    initial: { width: 0 },
    animate: {
        width: 4,
        transition: { type: 'spring', stiffness: 400, damping: 25 },
    },
}

// ===== Modal Animations =====
export const modalOverlay: Variants = {
    initial: { opacity: 0 },
    animate: { opacity: 1 },
    exit: { opacity: 0 },
}

export const modalVariants: Variants = {
    initial: { opacity: 0, scale: 0.95, y: 10 },
    animate: {
        opacity: 1,
        scale: 1,
        y: 0,
        transition: { type: 'spring', stiffness: 400, damping: 30 },
    },
    exit: {
        opacity: 0,
        scale: 0.95,
        y: 10,
        transition: { duration: 0.15 },
    },
}

// ===== Expand/Collapse =====
export const expandVariants: Variants = {
    collapsed: {
        height: 0,
        opacity: 0,
        transition: { duration: 0.2, ease: 'easeInOut' },
    },
    expanded: {
        height: 'auto',
        opacity: 1,
        transition: { duration: 0.3, ease: 'easeOut' },
    },
}

// ===== Chat Animations =====
export const chatBubbleVariants: Variants = {
    initial: { opacity: 0, y: 20, scale: 0.95 },
    animate: {
        opacity: 1,
        y: 0,
        scale: 1,
        transition: { type: 'spring', stiffness: 400, damping: 25 },
    },
}

export const typingIndicator: Variants = {
    animate: {
        scale: [1, 1.2, 1],
        transition: {
            duration: 0.6,
            repeat: Infinity,
            repeatDelay: 0.2,
        },
    },
}

// ===== List Animations =====
export const listVariants: Variants = {
    initial: {},
    animate: {
        transition: { staggerChildren: 0.05 },
    },
}

export const listItemVariants: Variants = {
    initial: { opacity: 0, x: -10 },
    animate: {
        opacity: 1,
        x: 0,
        transition: { type: 'spring', stiffness: 400, damping: 25 },
    },
    exit: { opacity: 0, x: 10 },
}

// ===== Glow Pulse =====
export const glowPulse: Variants = {
    animate: {
        boxShadow: [
            '0 0 20px rgba(34, 197, 94, 0.2)',
            '0 0 30px rgba(34, 197, 94, 0.4)',
            '0 0 20px rgba(34, 197, 94, 0.2)',
        ],
        transition: {
            duration: 2,
            repeat: Infinity,
            ease: 'easeInOut',
        },
    },
}

// ===== Floating Animation =====
export const floatVariants: Variants = {
    animate: {
        y: [0, -8, 0],
        transition: {
            duration: 3,
            repeat: Infinity,
            ease: 'easeInOut',
        },
    },
}
