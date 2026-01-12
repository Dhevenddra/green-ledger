'use client'

import { motion } from 'framer-motion'
import {
    Leaf,
    FileText,
    Brain,
    CheckCircle,
    AlertTriangle,
    Workflow
} from 'lucide-react'
import { cn } from '@/lib/utils'

const steps = [
    {
        icon: FileText,
        title: '1. Upload Documents',
        description: 'Upload loan documents (PDF, TXT) containing ESG clauses.',
    },
    {
        icon: Brain,
        title: '2. AI Extraction',
        description: 'AI extracts ESG clauses with category and confidence scores.',
    },
    {
        icon: CheckCircle,
        title: '3. Human Review',
        description: 'Review and approve extracted clauses (human-in-the-loop).',
    },
    {
        icon: Workflow,
        title: '4. Create Obligations',
        description: 'Convert approved clauses into trackable obligations.',
    },
    {
        icon: AlertTriangle,
        title: '5. Track Compliance',
        description: 'Upload metrics and receive alerts for non-compliance.',
    },
]

export default function OverviewPage() {
    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="space-y-10"
        >
            <div>
                <h1 className="text-3xl font-bold text-foreground mb-2">Overview</h1>
                <p className="text-muted-foreground">
                    Learn about GreenLedger and how it helps track ESG compliance.
                </p>
            </div>

            {/* What is GreenLedger */}
            <section>
                <h2 className="text-2xl font-bold text-foreground mb-4">What is GreenLedger?</h2>
                <p className="text-muted-foreground leading-relaxed">
                    GreenLedger is an AI-powered ESG compliance platform for sustainability-linked loans.
                    It automatically extracts ESG clauses from loan documents, enables human review,
                    tracks compliance obligations, and provides portfolio-level analytics.
                </p>
            </section>

            {/* Key Features */}
            <section>
                <h2 className="text-2xl font-bold text-foreground mb-4">Key Features</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="p-4 rounded-xl border border-border bg-surface">
                        <Leaf className="w-6 h-6 text-accent mb-3" />
                        <h3 className="font-semibold text-foreground mb-1">ESG Clause Extraction</h3>
                        <p className="text-sm text-muted-foreground">
                            AI-powered extraction of Environmental, Social, and Governance clauses from documents.
                        </p>
                    </div>
                    <div className="p-4 rounded-xl border border-border bg-surface">
                        <CheckCircle className="w-6 h-6 text-accent mb-3" />
                        <h3 className="font-semibold text-foreground mb-1">Human-in-the-Loop</h3>
                        <p className="text-sm text-muted-foreground">
                            Review and approve AI extractions before operationalizing obligations.
                        </p>
                    </div>
                    <div className="p-4 rounded-xl border border-border bg-surface">
                        <Brain className="w-6 h-6 text-accent mb-3" />
                        <h3 className="font-semibold text-foreground mb-1">RAG-Powered Q&A</h3>
                        <p className="text-sm text-muted-foreground">
                            Ask questions about your documents using natural language.
                        </p>
                    </div>
                    <div className="p-4 rounded-xl border border-border bg-surface">
                        <AlertTriangle className="w-6 h-6 text-accent mb-3" />
                        <h3 className="font-semibold text-foreground mb-1">Compliance Alerts</h3>
                        <p className="text-sm text-muted-foreground">
                            Automatic alerts when obligations become non-compliant.
                        </p>
                    </div>
                </div>
            </section>

            {/* Workflow */}
            <section>
                <h2 className="text-2xl font-bold text-foreground mb-6">Workflow</h2>
                <div className="space-y-4">
                    {steps.map((step, i) => (
                        <motion.div
                            key={step.title}
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: i * 0.1 }}
                            className="flex items-start gap-4 p-4 rounded-xl border border-border bg-surface"
                        >
                            <div className="w-10 h-10 rounded-lg bg-accent/10 flex items-center justify-center shrink-0">
                                <step.icon className="w-5 h-5 text-accent" />
                            </div>
                            <div>
                                <h3 className="font-semibold text-foreground">{step.title}</h3>
                                <p className="text-sm text-muted-foreground">{step.description}</p>
                            </div>
                        </motion.div>
                    ))}
                </div>
            </section>

            {/* Architecture */}
            <section>
                <h2 className="text-2xl font-bold text-foreground mb-4">Architecture</h2>
                <div className="p-6 rounded-xl border border-border bg-muted/50 overflow-x-auto">
                    <pre className="text-xs sm:text-sm text-muted-foreground whitespace-pre min-w-max">
                        {`┌─────────────────┐     ┌─────────────────┐     ┌─────────────────┐
│   Frontend      │────▶│   FastAPI       │────▶│   PostgreSQL    │
│   (Electron)    │     │   Backend       │     │   (SQLite)      │
└─────────────────┘     └────────┬────────┘     └─────────────────┘
                                 │
                    ┌────────────┼────────────┐
                    ▼            ▼            ▼
            ┌───────────┐ ┌───────────┐ ┌───────────┐
            │  OpenAI   │ │ ChromaDB  │ │  Gemini   │
            │  (LLM)    │ │ (Vectors) │ │  (LLM)    │
            └───────────┘ └───────────┘ └───────────┘`}
                    </pre>
                </div>
            </section>
        </motion.div>
    )
}
