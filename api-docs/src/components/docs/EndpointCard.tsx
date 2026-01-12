'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ChevronDown, ChevronRight } from 'lucide-react'
import { MethodBadge } from './MethodBadge'
import { CodeTabs } from './CodeBlock'
import { generateCodeSnippets, cn } from '@/lib/utils'

export interface EndpointCardProps {
    method: string
    path: string
    summary?: string
    description?: string
    parameters?: Array<{
        name: string
        in: string
        required?: boolean
        schema?: { type: string }
        description?: string
    }>
    requestBody?: {
        content?: {
            'application/json'?: {
                schema?: Record<string, unknown>
            }
        }
    }
    responses?: Record<string, { description: string }>
}

export function EndpointCard({
    method,
    path,
    summary,
    description,
    parameters,
    requestBody,
    responses,
}: EndpointCardProps) {
    const [isExpanded, setIsExpanded] = useState(false)
    const snippets = generateCodeSnippets(method, path)

    return (
        <motion.div
            layout
            className={cn(
                'rounded-xl border border-border bg-surface overflow-hidden',
                'hover:border-accent/30 transition-colors'
            )}
        >
            {/* Header */}
            <button
                onClick={() => setIsExpanded(!isExpanded)}
                className="w-full flex items-center gap-4 p-4 text-left hover:bg-muted/50 transition-colors"
            >
                <MethodBadge method={method} />
                <code className="flex-1 text-sm font-mono text-foreground">{path}</code>
                <span className="text-sm text-muted-foreground hidden md:block">{summary}</span>
                <motion.div
                    animate={{ rotate: isExpanded ? 90 : 0 }}
                    transition={{ duration: 0.2 }}
                >
                    <ChevronRight className="w-5 h-5 text-muted-foreground" />
                </motion.div>
            </button>

            {/* Expanded content */}
            <AnimatePresence>
                {isExpanded && (
                    <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        className="overflow-hidden"
                    >
                        <div className="p-4 pt-0 space-y-6 border-t border-border">
                            {/* Description */}
                            {description && (
                                <p className="text-muted-foreground">{description}</p>
                            )}

                            {/* Parameters */}
                            {parameters && parameters.length > 0 && (
                                <div>
                                    <h4 className="font-semibold text-foreground mb-3">Parameters</h4>
                                    <div className="rounded-lg border border-border overflow-hidden">
                                        <table className="w-full text-sm">
                                            <thead className="bg-muted">
                                                <tr>
                                                    <th className="px-4 py-2 text-left font-medium text-muted-foreground">Name</th>
                                                    <th className="px-4 py-2 text-left font-medium text-muted-foreground">Type</th>
                                                    <th className="px-4 py-2 text-left font-medium text-muted-foreground">Required</th>
                                                    <th className="px-4 py-2 text-left font-medium text-muted-foreground">Description</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {parameters.map((param, i) => (
                                                    <tr key={i} className="border-t border-border">
                                                        <td className="px-4 py-2 font-mono text-accent">{param.name}</td>
                                                        <td className="px-4 py-2 text-muted-foreground">{param.schema?.type || param.in}</td>
                                                        <td className="px-4 py-2">
                                                            {param.required ? (
                                                                <span className="text-xs px-2 py-0.5 rounded bg-accent/10 text-accent">Required</span>
                                                            ) : (
                                                                <span className="text-xs text-muted-foreground">Optional</span>
                                                            )}
                                                        </td>
                                                        <td className="px-4 py-2 text-muted-foreground">{param.description || '-'}</td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                            )}

                            {/* Code Examples */}
                            <div>
                                <h4 className="font-semibold text-foreground mb-3">Code Examples</h4>
                                <CodeTabs snippets={snippets} />
                            </div>

                            {/* Responses */}
                            {responses && (
                                <div>
                                    <h4 className="font-semibold text-foreground mb-3">Responses</h4>
                                    <div className="space-y-2">
                                        {Object.entries(responses).map(([code, resp]) => (
                                            <div
                                                key={code}
                                                className="flex items-center gap-3 px-4 py-2 rounded-lg bg-muted"
                                            >
                                                <span className={cn(
                                                    'font-mono font-bold',
                                                    code.startsWith('2') ? 'text-accent' : 'text-red-500'
                                                )}>
                                                    {code}
                                                </span>
                                                <span className="text-muted-foreground">{resp.description}</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </motion.div>
    )
}
