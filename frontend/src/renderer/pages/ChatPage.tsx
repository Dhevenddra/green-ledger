/**
 * RAG Chat Page
 * 
 * Natural language querying with mandatory citations.
 * v1.1: Requires scope selection (loan or document) before querying.
 */
import React, { useState, useRef, useEffect } from 'react'
import {
    Send,
    FileText,
    AlertTriangle,
    Sparkles,
    Shield,
    ChevronDown,
} from 'lucide-react'
import { chatApi, documentsApi } from '../services/api'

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

    // Load documents for scope selection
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

    // Get unique loans from documents
    const uniqueLoans = Array.from(
        new Map(
            documents
                .filter(d => d.loan_id)
                .map(d => [d.loan_id, { loan_id: d.loan_id, borrower: d.borrower }])
        ).values()
    )

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!input.trim() || loading) return

        // Check if scope is selected (MANDATORY)
        if (!selectedScope) {
            const warningMessage: ChatMessage = {
                id: Date.now(),
                role: 'assistant',
                content: 'Please select a loan or document scope before asking questions. This is required for accurate, scoped answers.',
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
            // Build scope object based on selection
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
                content: 'INSUFFICIENT DATA — CANNOT ANSWER. An error occurred while processing your query. Please try again.',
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
        <div className="flex flex-col h-[calc(100vh-8rem)] animate-fade-in">
            {/* Header */}
            <div className="mb-6">
                <h1 className="text-3xl font-bold text-white">Ask GreenLedger</h1>
                <p className="text-dark-400 mt-1">
                    Query your ESG obligations using natural language • All answers include source citations
                </p>
            </div>

            {/* Scope Selector - MANDATORY */}
            <div className="mb-4 flex items-center gap-4">
                <div className="flex items-center gap-2 text-dark-400">
                    <Shield className="w-4 h-4" />
                    <span className="text-sm font-medium">Scope:</span>
                </div>
                <div className="relative">
                    <button
                        onClick={() => setShowScopeDropdown(!showScopeDropdown)}
                        className={`px-4 py-2 rounded-lg flex items-center gap-2 transition-colors ${selectedScope
                                ? 'bg-primary-600/20 border border-primary-500/50 text-primary-300'
                                : 'bg-amber-600/20 border border-amber-500/50 text-amber-300'
                            }`}
                    >
                        {selectedScope ? (
                            <>
                                <span>{selectedScope.label}</span>
                                <ChevronDown className="w-4 h-4" />
                            </>
                        ) : (
                            <>
                                <span>Select loan or document</span>
                                <ChevronDown className="w-4 h-4" />
                            </>
                        )}
                    </button>

                    {showScopeDropdown && (
                        <div className="absolute top-full left-0 mt-1 w-80 bg-dark-800 border border-dark-600 rounded-lg shadow-xl z-10 max-h-80 overflow-auto">
                            {/* Loans Section */}
                            <div className="p-2 border-b border-dark-600">
                                <p className="text-xs text-dark-500 px-2 py-1 uppercase tracking-wider">By Loan</p>
                                {uniqueLoans.length > 0 ? (
                                    uniqueLoans.map((loan) => (
                                        <button
                                            key={loan.loan_id}
                                            onClick={() => handleScopeSelect('loan', loan.loan_id, `Loan: ${loan.loan_id}`)}
                                            className="w-full px-3 py-2 text-left hover:bg-dark-700 rounded text-sm text-white flex justify-between items-center"
                                        >
                                            <span>{loan.loan_id}</span>
                                            <span className="text-dark-500 text-xs">{loan.borrower}</span>
                                        </button>
                                    ))
                                ) : (
                                    <p className="px-3 py-2 text-dark-500 text-sm">No loans available</p>
                                )}
                            </div>

                            {/* Documents Section */}
                            <div className="p-2">
                                <p className="text-xs text-dark-500 px-2 py-1 uppercase tracking-wider">By Document</p>
                                {documents.length > 0 ? (
                                    documents.map((doc) => (
                                        <button
                                            key={doc.id}
                                            onClick={() => handleScopeSelect('document', doc.id, `Doc: ${doc.filename.slice(0, 30)}...`)}
                                            className="w-full px-3 py-2 text-left hover:bg-dark-700 rounded text-sm text-white"
                                        >
                                            <div className="truncate">{doc.filename}</div>
                                            <div className="text-xs text-dark-500">{doc.loan_id || 'No loan ID'}</div>
                                        </button>
                                    ))
                                ) : (
                                    <p className="px-3 py-2 text-dark-500 text-sm">No documents available</p>
                                )}
                            </div>
                        </div>
                    )}
                </div>
                {!selectedScope && (
                    <span className="text-amber-400 text-sm">⚠ Required for queries</span>
                )}
            </div>

            {/* Chat Area */}
            <div className="flex-1 glass rounded-xl overflow-hidden flex flex-col">
                {/* Messages */}
                <div className="flex-1 overflow-auto p-6 space-y-6">
                    {messages.length === 0 ? (
                        <div className="h-full flex flex-col items-center justify-center text-center">
                            <div className="w-16 h-16 rounded-2xl bg-primary-500/20 flex items-center justify-center mb-4">
                                <Sparkles className="w-8 h-8 text-primary-400" />
                            </div>
                            <h3 className="text-xl font-semibold text-white mb-2">
                                Ask about your ESG obligations
                            </h3>
                            <p className="text-dark-400 max-w-md mb-6">
                                {selectedScope
                                    ? `Querying: ${selectedScope.label}`
                                    : 'First, select a loan or document scope above, then ask your question.'}
                            </p>

                            {/* Example Queries */}
                            <div className="grid grid-cols-2 gap-3 max-w-2xl">
                                {exampleQueries.map((query, i) => (
                                    <button
                                        key={i}
                                        onClick={() => handleExampleClick(query)}
                                        className="p-3 bg-dark-800 hover:bg-dark-700 rounded-lg text-left text-sm text-dark-300 hover:text-white transition-colors"
                                    >
                                        "{query}"
                                    </button>
                                ))}
                            </div>
                        </div>
                    ) : (
                        messages.map((message) => (
                            <div
                                key={message.id}
                                className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
                            >
                                <div className={`chat-bubble ${message.role === 'user' ? 'chat-bubble-user' : 'chat-bubble-assistant'}`}>
                                    {/* Refusal Warning */}
                                    {message.isRefusal && (
                                        <div className="flex items-center gap-2 mb-3 text-amber-400">
                                            <AlertTriangle className="w-4 h-4" />
                                            <span className="text-sm font-medium">Insufficient Data</span>
                                        </div>
                                    )}

                                    {/* Message Content */}
                                    <p className="whitespace-pre-wrap">{message.content}</p>

                                    {/* Sources */}
                                    {message.sources && message.sources.length > 0 && (
                                        <div className="mt-4 pt-4 border-t border-dark-600">
                                            <p className="text-xs text-dark-400 mb-2">Sources:</p>
                                            <div className="space-y-2">
                                                {message.sources.map((source, i) => (
                                                    <div key={i} className="source-citation flex items-start gap-2">
                                                        <FileText className="w-3 h-3 mt-0.5 text-dark-400 flex-shrink-0" />
                                                        <div>
                                                            <span className="text-primary-400">
                                                                {source.document}, Page {source.page}
                                                            </span>
                                                            <p className="text-dark-400 mt-1 line-clamp-2">{source.text}</p>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>
                        ))
                    )}

                    {/* Loading indicator */}
                    {loading && (
                        <div className="flex justify-start">
                            <div className="chat-bubble chat-bubble-assistant">
                                <div className="flex items-center gap-2">
                                    <div className="w-2 h-2 bg-primary-400 rounded-full animate-bounce" />
                                    <div className="w-2 h-2 bg-primary-400 rounded-full animate-bounce delay-100" />
                                    <div className="w-2 h-2 bg-primary-400 rounded-full animate-bounce delay-200" />
                                </div>
                            </div>
                        </div>
                    )}

                    <div ref={messagesEndRef} />
                </div>

                {/* Input */}
                <form onSubmit={handleSubmit} className="p-4 border-t border-dark-700">
                    <div className="flex items-center gap-4">
                        <input
                            ref={inputRef}
                            type="text"
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            placeholder={selectedScope
                                ? "Ask about ESG obligations, compliance, or deadlines..."
                                : "⚠ Select a scope first, then ask your question..."
                            }
                            className="flex-1 px-4 py-3 bg-dark-800 border border-dark-600 rounded-lg text-white placeholder-dark-500 focus:outline-none focus:border-primary-500"
                            disabled={loading}
                        />
                        <button
                            type="submit"
                            disabled={!input.trim() || loading}
                            className="p-3 bg-primary-600 hover:bg-primary-500 disabled:bg-dark-700 disabled:cursor-not-allowed rounded-lg text-white transition-colors"
                        >
                            <Send className="w-5 h-5" />
                        </button>
                    </div>
                    <p className="text-xs text-dark-500 mt-2 text-center">
                        {selectedScope
                            ? `Scope: ${selectedScope.label} • All answers are grounded in your documents.`
                            : 'Select a loan or document to enable queries.'}
                    </p>
                </form>
            </div>
        </div>
    )
}
