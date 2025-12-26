/**
 * Main Layout Component
 * 
 * Provides consistent navigation and structure across all pages.
 */
import React from 'react'
import { Link, useLocation } from 'react-router-dom'
import {
    LayoutDashboard,
    Upload,
    FileText,
    MessageSquare,
    Bell,
    Briefcase,
    Leaf,
} from 'lucide-react'

interface LayoutProps {
    children: React.ReactNode
}

const navItems = [
    { path: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { path: '/upload', icon: Upload, label: 'Upload' },
    { path: '/clauses', icon: FileText, label: 'ESG Clauses' },
    { path: '/chat', icon: MessageSquare, label: 'Ask AI' },
    { path: '/alerts', icon: Bell, label: 'Alerts' },
    { path: '/portfolio', icon: Briefcase, label: 'Portfolio' },
]

export default function Layout({ children }: LayoutProps) {
    const location = useLocation()

    return (
        <div className="flex h-screen bg-dark-950">
            {/* Sidebar */}
            <aside className="w-64 bg-dark-900 border-r border-dark-700 flex flex-col">
                {/* Logo */}
                <div className="p-6 border-b border-dark-700">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center">
                            <Leaf className="w-6 h-6 text-white" />
                        </div>
                        <div>
                            <h1 className="text-xl font-bold gradient-text">GreenLedger</h1>
                            <p className="text-xs text-dark-400">ESG Compliance</p>
                        </div>
                    </div>
                </div>

                {/* Navigation */}
                <nav className="flex-1 p-4 space-y-1">
                    {navItems.map((item) => {
                        const isActive = location.pathname === item.path
                        const Icon = item.icon

                        return (
                            <Link
                                key={item.path}
                                to={item.path}
                                className={`
                  flex items-center gap-3 px-4 py-3 rounded-lg transition-all
                  ${isActive
                                        ? 'bg-primary-600/20 text-primary-400 border border-primary-600/30'
                                        : 'text-dark-300 hover:bg-dark-800 hover:text-white'
                                    }
                `}
                            >
                                <Icon className="w-5 h-5" />
                                <span className="font-medium">{item.label}</span>
                            </Link>
                        )
                    })}
                </nav>

                {/* Footer */}
                <div className="p-4 border-t border-dark-700">
                    <div className="glass rounded-lg p-3">
                        <p className="text-xs text-dark-400 mb-1">System Status</p>
                        <div className="flex items-center gap-2">
                            <div className="w-2 h-2 rounded-full bg-primary-500 animate-pulse" />
                            <span className="text-sm text-white">Ready</span>
                        </div>
                    </div>
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 overflow-auto">
                <div className="p-8">
                    {children}
                </div>
            </main>
        </div>
    )
}
