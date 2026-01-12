'use client'

import { useTheme } from 'next-themes'
import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Search, Sun, Moon, Github, ExternalLink } from 'lucide-react'
import { cn } from '@/lib/utils'

interface HeaderProps {
    onSearchOpen: () => void
}

export function Header({ onSearchOpen }: HeaderProps) {
    const { theme, setTheme } = useTheme()
    const [mounted, setMounted] = useState(false)

    useEffect(() => setMounted(true), [])

    return (
        <header
            className="fixed top-0 right-0 h-16 border-b border-border bg-surface/80 backdrop-blur-xl z-30"
            style={{ left: '256px' }}
        >
            <div className="h-full flex items-center justify-between pl-8 pr-10">
                {/* Spacer for left side */}
                <div className="w-48" />

                {/* Search - Centered */}
                <button
                    onClick={onSearchOpen}
                    className={cn(
                        'flex items-center justify-between px-4 py-2.5 rounded-lg border border-border',
                        'bg-muted/50 text-muted-foreground text-sm',
                        'hover:border-accent/30 hover:bg-muted transition-all duration-150',
                        'w-96'
                    )}
                >
                    <div className="flex items-center gap-3">
                        <Search className="w-4 h-4" />
                        <span>Search docs...</span>
                    </div>
                    <kbd className="text-xs bg-background px-2 py-0.5 rounded border border-border">
                        ⌘K
                    </kbd>
                </button>

                {/* Right side */}
                <div className="flex items-center gap-5">
                    {/* Theme toggle */}
                    {mounted && (
                        <motion.button
                            whileTap={{ scale: 0.95 }}
                            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
                            className={cn(
                                'p-2.5 rounded-lg text-muted-foreground',
                                'hover:text-foreground hover:bg-muted transition-colors'
                            )}
                        >
                            {theme === 'dark' ? (
                                <Sun className="w-5 h-5" />
                            ) : (
                                <Moon className="w-5 h-5" />
                            )}
                        </motion.button>
                    )}

                    {/* GitHub */}
                    <a
                        href="https://github.com/Dhevenddra/green-ledger"
                        target="_blank"
                        rel="noopener noreferrer"
                        className={cn(
                            'p-2.5 rounded-lg text-muted-foreground',
                            'hover:text-foreground hover:bg-muted transition-colors'
                        )}
                    >
                        <Github className="w-5 h-5" />
                    </a>

                    {/* API Status */}
                    <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-accent/10 text-accent text-sm">
                        <span className="w-2 h-2 rounded-full bg-accent animate-pulse" />
                        <span className="font-medium">API Online</span>
                    </div>
                </div>
            </div>
        </header>
    )
}
