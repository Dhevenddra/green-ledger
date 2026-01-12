/**
 * Chat Page - Premium Floating Chat Interface
 * Light theme with gradient header and source pills
 */
import { useState, useRef, useEffect, FormEvent } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
    Send,
    FileText,
    AlertTriangle,
    Sparkles,
    Shield,
    ChevronDown,
    Bot,
    User,
} from 'lucide-react'
import { chatApi, documentsApi } from '../services/api'
import { cn, chatBubbleVariants, staggerItem } from '../utils/motion'
import { Button } from '../components/ui/Button'
import { Card, CardContent } from '../components/ui/Card'
import { Badge } from '../components/ui/Badge'

interface ChatMessage {
    id: number
    role: 'user' | 'assistant'
    content: string
    sources?: Array<{
        document: string
        page: number
        text: string
        relevance_score: number
    }>
    isRefusal?: boolean
}

interface Document {
    id: number
    filename: string
    loan_id: string
    borrower: string
}

const exampleQueries = [
    "What are the carbon emission reduction targets?",
    "Is there a penalty for missing ESG targets?",
    "What are the sustainability-linked KPIs?",
    "What governance requirements exist?",
]

export default function ChatPage() {
    const [messages, setMessages] = useState<ChatMessage[]>([])
    const [input, setInput] = useState('')
    const [loading, setLoading] = useState(false)
    const [documents, setDocuments] = useState<Document[]>([])
    const [selectedScope, setSelectedScope] = useState<{
        type: 'loan' | 'document'
        value: string | number
        label: string
    } | null>(null)
    const [showScopeDropdown, setShowScopeDropdown] = useState(false)
    const messagesEndRef = useRef<HTMLDivElement>(null)
    const inputRef = useRef<HTMLInputElement>(null)

    useEffect(() => {
        const loadDocuments = async () => {
            try {
                const data = await documentsApi.list()
                setDocuments(data.documents || [])
            } catch (error) {
                console.error('Failed to load documents:', error)
            }
        }
        loadDocuments()
    }, [])

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
    }, [messages])

    const uniqueLoans = Array.from(
        new Map(
            documents
                .filter(d => d.loan_id)
                .map(d => [d.loan_id, { loan_id: d.loan_id, borrower: d.borrower }])
        ).values()
    )

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault()
        if (!input.trim() || loading) return

        if (!selectedScope) {
            const warningMessage: ChatMessage = {
                id: Date.now(),
                role: 'assistant',
                content: 'Please select a loan or document scope before asking questions.',
                isRefusal: true,
            }
            setMessages(prev => [...prev, warningMessage])
            return
        }

        const userMessage: ChatMessage = {
            id: Date.now(),
            role: 'user',
            content: input.trim(),
        }

        setMessages(prev => [...prev, userMessage])
        setInput('')
        setLoading(true)

        try {
            const scope = selectedScope.type === 'loan'
                ? { loan_id: selectedScope.value as string }
                : { document_id: selectedScope.value as number }

            const response = await chatApi.query(input.trim(), scope)

            const assistantMessage: ChatMessage = {
                id: Date.now() + 1,
                role: 'assistant',
                content: response.answer,
                sources: response.sources,
                isRefusal: response.is_refusal,
            }

            setMessages(prev => [...prev, assistantMessage])
        } catch (error) {
            const errorMessage: ChatMessage = {
                id: Date.now() + 1,
                role: 'assistant',
                content: 'An error occurred while processing your query. Please try again.',
                isRefusal: true,
            }
            setMessages(prev => [...prev, errorMessage])
        } finally {
            setLoading(false)
            inputRef.current?.focus()
        }
    }

    const handleExampleClick = (query: string) => {
        setInput(query)
        inputRef.current?.focus()
    }

    const handleScopeSelect = (type: 'loan' | 'document', value: string | number, label: string) => {
        setSelectedScope({ type, value, label })
        setShowScopeDropdown(false)
    }

    return (
        <motion.div
            variants={staggerItem}
            initial="initial"
            animate="animate"
            className="flex flex-col h-[calc(100vh-8rem)]"
        >
            {/* Header */}
            <div className="gradient-header rounded-card p-8 -mx-8 -mt-8 mb-6">
                <h1 className="text-display text-text">Ask GreenLedger</h1>
                <p className="text-text-secondary mt-2">
                    Query your ESG obligations using natural language • All answers include source citations
                </p>
            </div>

            {/* Scope Selector */}
            <div className="mb-4 flex items-center gap-4">
                <div className="flex items-center gap-2 text-text-secondary">
                    <Shield className="w-4 h-4" />
                    <span className="text-sm font-medium">Scope:</span>
                </div>
                <div className="relative">
                    <Button
                        onClick={() => setShowScopeDropdown(!showScopeDropdown)}
                        variant={selectedScope ? 'secondary' : 'outline'}
                        size="sm"
                    >
                        <span>{selectedScope?.label || 'Select loan or document'}</span>
                        <ChevronDown className="w-4 h-4" />
                    </Button>

                    <AnimatePresence>
                        {showScopeDropdown && (
                            <motion.div
                                initial={{ opacity: 0, y: -10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -10 }}
                                className="absolute top-full left-0 mt-2 w-80 bg-surface border border-border rounded-card shadow-float z-10 max-h-80 overflow-auto"
                            >
                                <div className="p-2 border-b border-border">
                                    <p className="text-xs text-text-muted px-2 py-1 uppercase">By Loan</p>
                                    {uniqueLoans.length > 0 ? (
                                        uniqueLoans.map((loan) => (
                                            <button
                                                key={loan.loan_id}
                                                onClick={() => handleScopeSelect('loan', loan.loan_id, `Loan: ${loan.loan_id}`)}
                                                className="w-full px-3 py-2 text-left hover:bg-background rounded-lg text-sm text-text flex justify-between items-center"
                                            >
                                                <span>{loan.loan_id}</span>
                                                <span className="text-text-muted text-xs">{loan.borrower}</span>
                                            </button>
                                        ))
                                    ) : (
                                        <p className="px-3 py-2 text-text-muted text-sm">No loans available</p>
                                    )}
                                </div>

                                <div className="p-2">
                                    <p className="text-xs text-text-muted px-2 py-1 uppercase">By Document</p>
                                    {documents.length > 0 ? (
                                        documents.map((doc) => (
                                            <button
                                                key={doc.id}
                                                onClick={() => handleScopeSelect('document', doc.id, `Doc: ${doc.filename.slice(0, 30)}...`)}
                                                className="w-full px-3 py-2 text-left hover:bg-background rounded-lg text-sm text-text"
                                            >
                                                <div className="truncate">{doc.filename}</div>
                                                <div className="text-xs text-text-muted">{doc.loan_id || 'No loan ID'}</div>
                                            </button>
                                        ))
                                    ) : (
                                        <p className="px-3 py-2 text-text-muted text-sm">No documents available</p>
                                    )}
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
                {!selectedScope && (
                    <Badge variant="warning">Required for queries</Badge>
                )}
            </div>

            {/* Chat Area */}
            <Card className="flex-1 flex flex-col overflow-hidden">
                <CardContent className="flex-1 overflow-auto space-y-4">
                    {messages.length === 0 ? (
                        <div className="h-full flex flex-col items-center justify-center text-center py-12">
                            <motion.div
                                whileHover={{ scale: 1.05 }}
                                className="w-16 h-16 rounded-2xl bg-gradient-to-br from-accent to-accent-light flex items-center justify-center mb-4 shadow-glow"
                            >
                                <Sparkles className="w-8 h-8 text-white" />
                            </motion.div>
                            <h3 className="text-xl font-semibold text-text mb-2">
                                Ask about your ESG obligations
                            </h3>
                            <p className="text-text-secondary max-w-md mb-6">
                                {selectedScope
                                    ? `Querying: ${selectedScope.label}`
                                    : 'First, select a loan or document scope above.'}
                            </p>

                            <div className="grid grid-cols-2 gap-3 max-w-2xl">
                                {exampleQueries.map((query, i) => (
                                    <motion.button
                                        key={i}
                                        whileHover={{ scale: 1.02, y: -2 }}
                                        onClick={() => handleExampleClick(query)}
                                        className="p-4 bg-background border border-border hover:border-accent/50 rounded-xl text-left text-sm text-text-secondary hover:text-text transition-all"
                                    >
                                        "{query}"
                                    </motion.button>
                                ))}
                            </div>
                        </div>
                    ) : (
                        <AnimatePresence>
                            {messages.map((message) => (
                                <motion.div
                                    key={message.id}
                                    variants={chatBubbleVariants}
                                    initial="initial"
                                    animate="animate"
                                    className={cn('flex gap-3', message.role === 'user' ? 'justify-end' : 'justify-start')}
                                >
                                    {message.role === 'assistant' && (
                                        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-accent to-accent-light flex items-center justify-center flex-shrink-0">
                                            <Bot className="w-4 h-4 text-white" />
                                        </div>
                                    )}

                                    <div className={cn(
                                        'max-w-[75%] rounded-2xl px-4 py-3',
                                        message.role === 'user'
                                            ? 'bg-gradient-to-r from-accent to-accent-light text-white'
                                            : message.isRefusal
                                                ? 'bg-warning-soft border border-warning/30 text-text'
                                                : 'bg-background border border-border text-text'
                                    )}>
                                        {message.isRefusal && (
                                            <div className="flex items-center gap-2 mb-2 text-warning">
                                                <AlertTriangle className="w-4 h-4" />
                                                <span className="text-sm font-medium">Insufficient Data</span>
                                            </div>
                                        )}

                                        <p className="whitespace-pre-wrap">{message.content}</p>

                                        {message.sources && message.sources.length > 0 && (
                                            <div className="mt-3 pt-3 border-t border-border">
                                                <p className="text-xs text-text-muted mb-2">Sources:</p>
                                                <div className="flex flex-wrap gap-2">
                                                    {message.sources.map((source, i) => (
                                                        <span key={i} className="source-pill">
                                                            <FileText className="w-3 h-3" />
                                                            {source.document}, p.{source.page}
                                                        </span>
                                                    ))}
                                                </div>
                                            </div>
                                        )}
                                    </div>

                                    {message.role === 'user' && (
                                        <div className="w-8 h-8 rounded-lg bg-text flex items-center justify-center flex-shrink-0">
                                            <User className="w-4 h-4 text-surface" />
                                        </div>
                                    )}
                                </motion.div>
                            ))}
                        </AnimatePresence>
                    )}

                    {loading && (
                        <div className="flex gap-3 justify-start">
                            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-accent to-accent-light flex items-center justify-center animate-pulse">
                                <Bot className="w-4 h-4 text-white" />
                            </div>
                            <div className="bg-background border border-border rounded-2xl px-4 py-3">
                                <div className="flex items-center gap-1">
                                    <div className="w-2 h-2 bg-accent rounded-full animate-bounce" />
                                    <div className="w-2 h-2 bg-accent rounded-full animate-bounce" style={{ animationDelay: '0.1s' }} />
                                    <div className="w-2 h-2 bg-accent rounded-full animate-bounce" style={{ animationDelay: '0.2s' }} />
                                </div>
                            </div>
                        </div>
                    )}

                    <div ref={messagesEndRef} />
                </CardContent>

                {/* Input */}
                <form onSubmit={handleSubmit} className="p-4 border-t border-border">
                    <div className="flex items-center gap-3">
                        <input
                            ref={inputRef}
                            type="text"
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            placeholder={selectedScope
                                ? "Ask about ESG obligations..."
                                : "Select a scope first..."
                            }
                            className="input"
                            disabled={loading}
                        />
                        <Button
                            type="submit"
                            disabled={!input.trim() || loading}
                            variant="primary"
                        >
                            <Send className="w-5 h-5" />
                        </Button>
                    </div>
                </form>
            </Card>
        </motion.div>
    )
}
