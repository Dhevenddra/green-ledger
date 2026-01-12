'use client'

import { motion } from 'framer-motion'
import Link from 'next/link'
import {
    ArrowRight,
    FileText,
    Leaf,
    MessageSquare,
    CheckCircle,
    Briefcase
} from 'lucide-react'
import { cn } from '@/lib/utils'

const apiGroups = [
    {
        title: 'Documents',
        href: '/api-reference/documents',
        icon: FileText,
        description: 'Upload and manage loan documents',
        endpoints: ['POST /documents/upload', 'GET /documents/', 'DELETE /documents/{id}'],
    },
    {
        title: 'Clauses',
        href: '/api-reference/clauses',
        icon: Leaf,
        description: 'ESG clause extraction and review',
        endpoints: ['GET /clauses/', 'PATCH /clauses/{id}/review', 'GET /clauses/stats'],
    },
    {
        title: 'Chat (RAG)',
        href: '/api-reference/chat',
        icon: MessageSquare,
        description: 'AI-powered document Q&A',
        endpoints: ['POST /chat/', 'GET /chat/history'],
    },
    {
        title: 'Compliance',
        href: '/api-reference/compliance',
        icon: CheckCircle,
        description: 'Obligations and metrics tracking',
        endpoints: ['POST /compliance/obligations', 'GET /compliance/obligations', 'POST /compliance/metrics'],
    },
    {
        title: 'Portfolio',
        href: '/api-reference/portfolio',
        icon: Briefcase,
        description: 'Portfolio-level analytics',
        endpoints: ['GET /portfolio/summary', 'GET /portfolio/by-loan', 'GET /portfolio/risk-summary'],
    },
]

export default function ApiReferencePage() {
    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="space-y-8"
        >
            <div>
                <h1 className="text-3xl font-bold text-foreground mb-2">API Reference</h1>
                <p className="text-muted-foreground">
                    Complete reference for all GreenLedger API endpoints.
                </p>
            </div>

            <div className="space-y-4">
                {apiGroups.map((group, i) => (
                    <motion.div
                        key={group.href}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.1 }}
                    >
                        <Link
                            href={group.href}
                            className={cn(
                                'block p-6 rounded-xl border border-border bg-surface',
                                'hover:border-accent/30 hover:shadow-card transition-all group'
                            )}
                        >
                            <div className="flex items-start gap-4">
                                <div className="w-12 h-12 rounded-xl bg-accent/10 flex items-center justify-center shrink-0">
                                    <group.icon className="w-6 h-6 text-accent" />
                                </div>
                                <div className="flex-1 min-w-0">
                                    <div className="flex items-center gap-2">
                                        <h2 className="text-lg font-semibold text-foreground">{group.title}</h2>
                                        <ArrowRight className="w-4 h-4 text-muted-foreground group-hover:translate-x-1 transition-transform" />
                                    </div>
                                    <p className="text-muted-foreground mt-1">{group.description}</p>
                                    <div className="flex flex-wrap gap-2 mt-3">
                                        {group.endpoints.map((endpoint, j) => (
                                            <span
                                                key={j}
                                                className="text-xs font-mono px-2 py-1 rounded bg-muted text-muted-foreground"
                                            >
                                                {endpoint}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </Link>
                    </motion.div>
                ))}
            </div>
        </motion.div>
    )
}
