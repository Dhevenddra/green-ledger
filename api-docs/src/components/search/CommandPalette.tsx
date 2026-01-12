'use client'

import { useEffect, useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { Command } from 'cmdk'
import { motion, AnimatePresence } from 'framer-motion'
import { Search, FileText, Book, ArrowRight } from 'lucide-react'
import { navigation } from '@/config/navigation'
import { cn } from '@/lib/utils'

interface CommandPaletteProps {
    open: boolean
    onOpenChange: (open: boolean) => void
}

export function CommandPalette({ open, onOpenChange }: CommandPaletteProps) {
    const router = useRouter()
    const [search, setSearch] = useState('')

    // Flatten navigation for search
    const allItems = navigation.flatMap(item =>
        item.items
            ? [item, ...item.items]
            : [item]
    )

    const filteredItems = allItems.filter(item =>
        item.title.toLowerCase().includes(search.toLowerCase())
    )

    const handleSelect = useCallback((href: string) => {
        onOpenChange(false)
        router.push(href)
    }, [onOpenChange, router])

    // Keyboard shortcut
    useEffect(() => {
        const down = (e: KeyboardEvent) => {
            if (e.key === 'k' && (e.metaKey || e.ctrlKey)) {
                e.preventDefault()
                onOpenChange(!open)
            }
            if (e.key === 'Escape') {
                onOpenChange(false)
            }
        }

        document.addEventListener('keydown', down)
        return () => document.removeEventListener('keydown', down)
    }, [open, onOpenChange])

    return (
        <AnimatePresence>
            {open && (
                <>
                    {/* Backdrop */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={() => onOpenChange(false)}
                        className="fixed inset-0 bg-foreground/20 backdrop-blur-sm z-50"
                    />

                    {/* Dialog */}
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95, y: -20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95, y: -20 }}
                        transition={{ type: 'spring', duration: 0.3 }}
                        className="fixed top-[20%] left-1/2 -translate-x-1/2 w-full max-w-lg z-50"
                    >
                        <Command
                            className={cn(
                                'rounded-xl border border-border bg-surface shadow-float overflow-hidden'
                            )}
                        >
                            {/* Search input */}
                            <div className="flex items-center gap-3 px-4 border-b border-border">
                                <Search className="w-5 h-5 text-muted-foreground" />
                                <Command.Input
                                    value={search}
                                    onValueChange={setSearch}
                                    placeholder="Search documentation..."
                                    className={cn(
                                        'w-full py-4 bg-transparent text-foreground placeholder:text-muted-foreground',
                                        'outline-none text-base'
                                    )}
                                />
                            </div>

                            {/* Results */}
                            <Command.List className="max-h-80 overflow-y-auto p-2">
                                <Command.Empty className="py-8 text-center text-muted-foreground">
                                    No results found.
                                </Command.Empty>

                                <Command.Group heading="Pages" className="px-2 py-1.5 text-xs font-medium text-muted-foreground">
                                    {filteredItems.map((item) => (
                                        <Command.Item
                                            key={item.href}
                                            value={item.title}
                                            onSelect={() => handleSelect(item.href)}
                                            className={cn(
                                                'flex items-center gap-3 px-3 py-2.5 rounded-lg cursor-pointer',
                                                'text-foreground hover:bg-muted transition-colors',
                                                'data-[selected=true]:bg-accent/10 data-[selected=true]:text-accent'
                                            )}
                                        >
                                            {item.icon ? (
                                                <item.icon className="w-4 h-4 text-muted-foreground" />
                                            ) : (
                                                <FileText className="w-4 h-4 text-muted-foreground" />
                                            )}
                                            <span className="flex-1">{item.title}</span>
                                            <ArrowRight className="w-4 h-4 text-muted-foreground" />
                                        </Command.Item>
                                    ))}
                                </Command.Group>
                            </Command.List>

                            {/* Footer */}
                            <div className="flex items-center justify-between px-4 py-2 border-t border-border text-xs text-muted-foreground">
                                <div className="flex items-center gap-2">
                                    <kbd className="px-1.5 py-0.5 rounded border border-border bg-muted">↵</kbd>
                                    <span>to select</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <kbd className="px-1.5 py-0.5 rounded border border-border bg-muted">esc</kbd>
                                    <span>to close</span>
                                </div>
                            </div>
                        </Command>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    )
}
