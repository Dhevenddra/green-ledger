'use client'

import { motion } from 'framer-motion'
import Link from 'next/link'
import { ArrowRight, FileText, CheckCircle, MessageSquare } from 'lucide-react'
import { cn } from '@/lib/utils'

const tutorials = [
    {
        title: 'Document Upload & Processing',
        description: 'Learn how to upload loan documents and trigger ESG clause extraction.',
        href: '#upload',
        icon: FileText,
        duration: '5 min',
        steps: [
            'Prepare your loan document (PDF or TXT)',
            'Upload using the /documents/upload endpoint',
            'Wait for processing to complete',
            'View extracted clauses',
        ],
    },
    {
        title: 'Clause Review Workflow',
        description: 'Implement the human-in-the-loop review process for AI-extracted clauses.',
        href: '#review',
        icon: CheckCircle,
        duration: '10 min',
        steps: [
            'Fetch clauses pending review',
            'Display clause details and confidence',
            'Approve or reject each clause',
            'Create obligations from approved clauses',
        ],
    },
    {
        title: 'Building a Chat Interface',
        description: 'Create a document Q&A interface using the RAG-powered chat API.',
        href: '#chat',
        icon: MessageSquare,
        duration: '15 min',
        steps: [
            'Set up a chat input component',
            'Send queries to /chat/ endpoint',
            'Display AI responses with sources',
            'Handle conversation history',
        ],
    },
]

export default function TutorialsPage() {
    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="space-y-8"
        >
            <div>
                <h1 className="text-3xl font-bold text-foreground mb-2">Tutorials</h1>
                <p className="text-muted-foreground">
                    Step-by-step guides for common integration patterns.
                </p>
            </div>

            <div className="space-y-6">
                {tutorials.map((tutorial, i) => (
                    <motion.div
                        key={tutorial.href}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.1 }}
                        id={tutorial.href.replace('#', '')}
                        className={cn(
                            'p-6 rounded-xl border border-border bg-surface',
                            'scroll-mt-24'
                        )}
                    >
                        <div className="flex items-start gap-4">
                            <div className="w-12 h-12 rounded-xl bg-accent/10 flex items-center justify-center shrink-0">
                                <tutorial.icon className="w-6 h-6 text-accent" />
                            </div>
                            <div className="flex-1">
                                <div className="flex items-center gap-3 mb-2">
                                    <h2 className="text-xl font-bold text-foreground">{tutorial.title}</h2>
                                    <span className="text-xs px-2 py-1 rounded-full bg-muted text-muted-foreground">
                                        {tutorial.duration}
                                    </span>
                                </div>
                                <p className="text-muted-foreground mb-4">{tutorial.description}</p>

                                <div className="p-4 rounded-lg bg-muted/50">
                                    <h4 className="font-medium text-foreground mb-3">Steps</h4>
                                    <ol className="space-y-2">
                                        {tutorial.steps.map((step, j) => (
                                            <li key={j} className="flex items-center gap-3 text-sm text-muted-foreground">
                                                <span className="w-6 h-6 rounded-full bg-accent/10 text-accent flex items-center justify-center text-xs font-bold">
                                                    {j + 1}
                                                </span>
                                                {step}
                                            </li>
                                        ))}
                                    </ol>
                                </div>
                            </div>
                        </div>
                    </motion.div>
                ))}
            </div>

            {/* Coming Soon */}
            <div className="p-6 rounded-xl border border-dashed border-border text-center">
                <p className="text-muted-foreground">
                    More tutorials coming soon! Check back for guides on compliance tracking,
                    portfolio analytics, and advanced integrations.
                </p>
            </div>
        </motion.div>
    )
}
