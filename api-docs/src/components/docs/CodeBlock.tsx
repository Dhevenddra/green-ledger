'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { Copy, Check } from 'lucide-react'
import { cn } from '@/lib/utils'

interface CodeBlockProps {
    code: string
    language?: string
    title?: string
}

const languageTabs = [
    { key: 'typescript', label: 'TypeScript' },
    { key: 'python', label: 'Python' },
    { key: 'curl', label: 'cURL' },
]

interface CodeTabsProps {
    snippets: {
        fetchCode: string
        axiosCode: string
        pythonCode: string
        curlCode: string
    }
}

export function CodeBlock({ code, language = 'typescript', title }: CodeBlockProps) {
    const [copied, setCopied] = useState(false)

    const handleCopy = async () => {
        await navigator.clipboard.writeText(code)
        setCopied(true)
        setTimeout(() => setCopied(false), 2000)
    }

    return (
        <div className="relative group rounded-xl overflow-hidden border border-border">
            {title && (
                <div className="px-4 py-2 bg-muted border-b border-border text-sm font-medium text-muted-foreground">
                    {title}
                </div>
            )}
            <pre className="!m-0 !rounded-none !border-0 overflow-x-auto">
                <code className={`language-${language}`}>{code}</code>
            </pre>

            {/* Copy button */}
            <motion.button
                whileTap={{ scale: 0.9 }}
                onClick={handleCopy}
                className={cn(
                    'absolute top-3 right-3 p-2 rounded-lg',
                    'bg-muted/80 backdrop-blur-sm border border-border',
                    'text-muted-foreground hover:text-foreground transition-colors',
                    'opacity-0 group-hover:opacity-100'
                )}
            >
                {copied ? (
                    <Check className="w-4 h-4 text-accent" />
                ) : (
                    <Copy className="w-4 h-4" />
                )}
            </motion.button>
        </div>
    )
}

export function CodeTabs({ snippets }: CodeTabsProps) {
    const [activeTab, setActiveTab] = useState<'fetch' | 'axios' | 'python' | 'curl'>('fetch')

    const tabs = [
        { key: 'fetch', label: 'fetch', code: snippets.fetchCode },
        { key: 'axios', label: 'axios', code: snippets.axiosCode },
        { key: 'python', label: 'Python', code: snippets.pythonCode },
        { key: 'curl', label: 'cURL', code: snippets.curlCode },
    ] as const

    const activeCode = tabs.find(t => t.key === activeTab)?.code || ''

    return (
        <div className="rounded-xl overflow-hidden border border-border">
            {/* Tabs */}
            <div className="flex border-b border-border bg-muted/50">
                {tabs.map((tab) => (
                    <button
                        key={tab.key}
                        onClick={() => setActiveTab(tab.key)}
                        className={cn(
                            'px-4 py-2 text-sm font-medium transition-colors',
                            activeTab === tab.key
                                ? 'bg-surface text-foreground border-b-2 border-accent'
                                : 'text-muted-foreground hover:text-foreground'
                        )}
                    >
                        {tab.label}
                    </button>
                ))}
            </div>

            {/* Code */}
            <CodeBlock code={activeCode} language={activeTab === 'python' ? 'python' : activeTab === 'curl' ? 'bash' : 'typescript'} />
        </div>
    )
}
