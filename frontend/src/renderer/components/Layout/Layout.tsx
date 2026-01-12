/**
 * Layout Component - Light Theme with Page Transitions
 * Premium fintech aesthetic
 */
import { type ReactNode } from 'react'
import { useLocation } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Sidebar } from './Sidebar'
import { pageVariants, pageTransition } from '../../utils/motion'

interface LayoutProps {
    children: ReactNode
}

export function Layout({ children }: LayoutProps) {
    const location = useLocation()

    return (
        <div className="min-h-screen bg-background">
            {/* Sidebar */}
            <Sidebar />

            {/* Main Content */}
            <main className="ml-72 min-h-screen">
                <AnimatePresence mode="wait">
                    <motion.div
                        key={location.pathname}
                        variants={pageVariants}
                        initial="initial"
                        animate="animate"
                        exit="exit"
                        transition={pageTransition}
                        className="p-8"
                    >
                        {children}
                    </motion.div>
                </AnimatePresence>
            </main>
        </div>
    )
}

export default Layout
