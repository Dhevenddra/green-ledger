'use client'

import { motion } from 'framer-motion'
import { MessageSquare } from 'lucide-react'
import { EndpointCard, EndpointCardProps } from '@/components/docs/EndpointCard'

const chatEndpoints: EndpointCardProps[] = [
    {
        method: 'POST',
        path: '/api/chat/',
        summary: 'Send a chat message',
        description: 'Send a question about your documents and receive an AI-generated answer using RAG (Retrieval-Augmented Generation).',
        parameters: [
            { name: 'query', in: 'body', required: true, schema: { type: 'string' }, description: 'The question to ask about your documents' },
            { name: 'scope', in: 'body', required: false, schema: { type: 'string' }, description: 'Limit search to specific documents (optional)' },
        ],
        responses: {
            '200': { description: 'AI-generated answer with source citations' },
            '400': { description: 'Invalid query' },
        },
    },
    {
        method: 'GET',
        path: '/api/chat/history',
        summary: 'Get chat history',
        description: 'Retrieve the conversation history for the current session.',
        parameters: [
            { name: 'limit', in: 'query', required: false, schema: { type: 'integer' }, description: 'Maximum number of messages to return' },
        ],
        responses: {
            '200': { description: 'List of chat messages' },
        },
    },
]

export default function ChatPage() {
    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="space-y-8"
        >
            <div>
                <div className="flex items-center gap-3 mb-2">
                    <div className="w-10 h-10 rounded-lg bg-accent/10 flex items-center justify-center">
                        <MessageSquare className="w-5 h-5 text-accent" />
                    </div>
                    <h1 className="text-3xl font-bold text-foreground">Chat API (RAG)</h1>
                </div>
                <p className="text-muted-foreground">
                    AI-powered document Q&A using Retrieval-Augmented Generation.
                </p>
            </div>

            <div className="p-5 rounded-xl border border-border bg-muted/50">
                <h3 className="font-semibold text-foreground mb-2">How it works</h3>
                <ol className="list-decimal list-inside text-muted-foreground space-y-2 text-sm">
                    <li>Your question is converted to an embedding vector</li>
                    <li>The system searches for relevant document chunks</li>
                    <li>Top matching chunks are sent to the LLM with your question</li>
                    <li>The LLM generates an answer with source citations</li>
                </ol>
            </div>

            <div className="space-y-4">
                {chatEndpoints.map((endpoint, i) => (
                    <motion.div
                        key={`${endpoint.method}-${endpoint.path}`}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.1 }}
                    >
                        <EndpointCard {...endpoint} />
                    </motion.div>
                ))}
            </div>
        </motion.div>
    )
}
