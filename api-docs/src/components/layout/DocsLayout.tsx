'use client'

import { useState } from 'react'
import { Sidebar } from '@/components/layout/Sidebar'
import { Header } from '@/components/layout/Header'
import { CommandPalette } from '@/components/search/CommandPalette'

export function DocsLayout({ children }: { children: React.ReactNode }) {
    const [searchOpen, setSearchOpen] = useState(false)

    return (
        <div className="min-h-screen bg-background overflow-hidden">
            {/* Fixed Sidebar */}
            <Sidebar />

            {/* Fixed Header */}
            <Header onSearchOpen={() => setSearchOpen(true)} />

            {/* Command Palette */}
            <CommandPalette open={searchOpen} onOpenChange={setSearchOpen} />

            {/* Scrollable Viewport */}
            <main
                className="fixed overflow-y-auto"
                style={{
                    left: '256px',
                    top: '64px',
                    right: 0,
                    bottom: 0
                }}
            >
                <div className="flex justify-center w-full">
                    <div className="w-full max-w-4xl px-10 py-12">
                        {children}
                    </div>
                </div>
            </main>
        </div>
    )
}
