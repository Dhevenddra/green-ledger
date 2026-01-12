'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ChevronDown, Leaf } from 'lucide-react'
import { navigation, NavItem } from '@/config/navigation'
import { cn } from '@/lib/utils'

function NavItemComponent({ item, depth = 0 }: { item: NavItem; depth?: number }) {
    const pathname = usePathname()
    const [isOpen, setIsOpen] = useState(
        item.items?.some(sub => pathname.startsWith(sub.href)) ?? false
    )
    const isActive = pathname === item.href || pathname.startsWith(item.href + '/')
    const hasChildren = item.items && item.items.length > 0
    const Icon = item.icon

    return (
        <div>
            <Link
                href={hasChildren ? '#' : item.href}
                onClick={(e) => {
                    if (hasChildren) {
                        e.preventDefault()
                        setIsOpen(!isOpen)
                    }
                }}
                className={cn(
                    'flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-150',
                    isActive && !hasChildren
                        ? 'bg-accent/10 text-accent'
                        : 'text-muted-foreground hover:text-foreground hover:bg-muted/50'
                )}
            >
                {Icon && <Icon className="w-4 h-4" />}
                <span className="flex-1">{item.title}</span>
                {hasChildren && (
                    <motion.div
                        animate={{ rotate: isOpen ? 180 : 0 }}
                        transition={{ duration: 0.2 }}
                    >
                        <ChevronDown className="w-4 h-4" />
                    </motion.div>
                )}
            </Link>

            <AnimatePresence>
                {hasChildren && isOpen && (
                    <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        className="overflow-hidden"
                    >
                        <div className="ml-7 mt-2 space-y-1 border-l-2 border-border pl-4">
                            {item.items!.map((subItem, index) => (
                                <div key={subItem.href} className="relative">
                                    {/* Branch connector */}
                                    <div className="absolute -left-3.5 top-3 w-2.5 h-px bg-border" />
                                    <NavItemComponent item={subItem} depth={depth + 1} />
                                </div>
                            ))}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    )
}

export function Sidebar() {
    return (
        <aside className="fixed top-0 left-0 h-screen w-64 border-r border-border bg-surface/80 backdrop-blur-xl z-40">
            {/* Logo */}
            <Link href="/" className="h-16 flex items-center gap-3 px-6 border-b border-border hover:bg-muted/50 transition-colors">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-accent to-accent-dark flex items-center justify-center">
                    <Leaf className="w-5 h-5 text-white" />
                </div>
                <div>
                    <span className="font-bold text-foreground">GreenLedger</span>
                    <span className="text-xs text-muted-foreground ml-1">Docs</span>
                </div>
            </Link>

            {/* Navigation */}
            <nav className="p-4 space-y-1 overflow-y-auto h-[calc(100vh-4rem)]">
                {navigation.map((item) => (
                    <NavItemComponent key={item.href} item={item} />
                ))}
            </nav>
        </aside>
    )
}
