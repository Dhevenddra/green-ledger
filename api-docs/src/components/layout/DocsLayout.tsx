'use client'

import { useState } from 'react'
import { Sidebar } from '@/components/layout/Sidebar'
import { Header } from '@/components/layout/Header'
import { CommandPalette } from '@/components/search/CommandPalette'

export function DocsLayout({ children }: { children: React.ReactNode }) {
    const [searchOpen, setSearchOpen] = useState(false)

    return (
        <div className="min-h-screen bg-background">
            <Sidebar />
            <Header onSearchOpen={() => setSearchOpen(true)} />
            <CommandPalette open={searchOpen} onOpenChange={setSearchOpen} />
            <main
                className="min-h-screen"
                style={{ paddingLeft: '256px', paddingTop: '64px' }}
            >
                <div className="w-full max-w-4xl mx-auto px-6 py-10">
                    {children}
                </div>
            </main>
        </div>
    )
}
