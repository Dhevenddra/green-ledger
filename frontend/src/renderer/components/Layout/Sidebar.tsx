/**
 * Sidebar Component - Floating Glassmorphism Design
 * Premium fintech aesthetic with animated icons
 */
import { NavLink, useLocation } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
    LayoutDashboard,
    Upload,
    FileSearch,
    MessageSquare,
    AlertCircle,
    Briefcase,
    Leaf,
} from 'lucide-react'
import { cn, sidebarItemVariants, staggerContainer, staggerItem, glowPulse } from '../../utils/motion'

const navItems = [
    { path: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { path: '/upload', label: 'Upload', icon: Upload },
    { path: '/clauses', label: 'ESG Clauses', icon: FileSearch },
    { path: '/chat', label: 'Ask AI', icon: MessageSquare },
    { path: '/alerts', label: 'Alerts', icon: AlertCircle },
    { path: '/portfolio', label: 'Portfolio', icon: Briefcase },
]

export function Sidebar() {
    const location = useLocation()

    return (
        <motion.aside
            initial={{ x: -20, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            className="fixed left-4 top-4 bottom-4 w-64 bg-surface/80 backdrop-blur-xl border border-border/50 rounded-card shadow-float z-40 flex flex-col"
        >
            {/* Logo */}
            <div className="p-6 border-b border-border/50">
                <div className="flex items-center gap-3">
                    <motion.div
                        whileHover={{ rotate: 10 }}
                        className="w-10 h-10 rounded-xl bg-gradient-to-br from-accent to-accent-light flex items-center justify-center shadow-glow"
                    >
                        <Leaf className="w-5 h-5 text-white" />
                    </motion.div>
                    <div>
                        <h1 className="text-lg font-bold text-text">GreenLedger</h1>
                        <p className="text-xs text-text-muted">ESG Compliance</p>
                    </div>
                </div>
            </div>

            {/* Navigation */}
            <motion.nav
                variants={staggerContainer}
                initial="initial"
                animate="animate"
                className="flex-1 p-4 space-y-1 overflow-y-auto"
            >
                {navItems.map((item) => {
                    const isActive = location.pathname === item.path
                    const Icon = item.icon

                    return (
                        <motion.div key={item.path} variants={staggerItem}>
                            <NavLink
                                to={item.path}
                                className={({ isActive }) =>
                                    cn(
                                        'relative flex items-center gap-3 px-4 py-3 rounded-xl',
                                        'text-sm font-medium transition-all duration-200',
                                        isActive
                                            ? 'bg-gradient-to-r from-accent/10 to-accent/5 text-accent'
                                            : 'text-text-secondary hover:bg-background hover:text-text'
                                    )
                                }
                            >
                                {isActive && (
                                    <motion.div
                                        layoutId="activeIndicator"
                                        className="absolute left-0 w-1 h-6 bg-accent rounded-r-full"
                                        transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                                    />
                                )}
                                <motion.div
                                    whileHover={{ scale: 1.1 }}
                                    whileTap={{ scale: 0.95 }}
                                >
                                    <Icon className="w-5 h-5" />
                                </motion.div>
                                <span>{item.label}</span>
                            </NavLink>
                        </motion.div>
                    )
                })}
            </motion.nav>

            {/* Status */}
            <div className="p-4 border-t border-border/50">
                <motion.div
                    variants={glowPulse}
                    animate="animate"
                    className="flex items-center gap-3 px-4 py-3 bg-accent-soft rounded-xl"
                >
                    <div className="w-2 h-2 rounded-full bg-accent animate-pulse" />
                    <span className="text-sm text-accent font-medium">System Ready</span>
                </motion.div>
            </div>
        </motion.aside>
    )
}

export default Sidebar
