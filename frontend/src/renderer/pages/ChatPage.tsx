/**
 * RAG Chat Page
 * 
 * Natural language querying with mandatory citations.
 */
import React, { useState, useRef, useEffect } from 'react'
import {
    Send,
    MessageSquare,
    FileText,
    AlertTriangle,
    Sparkles,
} from 'lucide-react'
import { chatApi } from '../services/api'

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

const exampleQueries = [
    "What ESG targets does this loan require?",
    "Which loans require carbon reporting?",
    "What are the sustainability-linked KPIs?",
    "What penalties apply for ESG non-compliance?",
]

export default function ChatPage() {
    const [messages, setMessages] = useState<ChatMessage[]>([])
    const [input, setInput] = useState('')
    const [loading, setLoading] = useState(false)
    const messagesEndRef = useRef<HTMLDivElement>(null)
    const inputRef = useRef<HTMLInputElement>(null)

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
    }, [messages])

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!input.trim() || loading) return

        const userMessage: ChatMessage = {
            id: Date.now(),
            role: 'user',
            content: input.trim(),
        }

        setMessages(prev => [...prev, userMessage])
        setInput('')
        setLoading(true)

        try {
            const response = await chatApi.query(input.trim())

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

    return (
        <div className="flex flex-col h-[calc(100vh-8rem)] animate-fade-in">
            {/* Header */}
            <div className="mb-6">
                <h1 className="text-3xl font-bold text-white">Ask GreenLedger</h1>
                <p className="text-dark-400 mt-1">
                    Query your ESG obligations using natural language • All answers include source citations
                </p>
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
                                I can help you find ESG clauses, check compliance, and answer questions about your loan agreements — always with citations.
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
                            placeholder="Ask about ESG obligations, compliance, or deadlines..."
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
                        All answers are grounded in your documents. If data is missing, I will say so.
                    </p>
                </form>
            </div>
        </div>
    )
}
