'use client'

import { motion } from 'framer-motion'
import { Key, Shield, Lock } from 'lucide-react'
import { CodeBlock } from '@/components/docs/CodeBlock'

export default function AuthenticationPage() {
    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="space-y-10"
        >
            <div>
                <h1 className="text-3xl font-bold text-foreground mb-2">Authentication</h1>
                <p className="text-muted-foreground">
                    Learn how to authenticate with the GreenLedger API.
                </p>
            </div>

            {/* Current Status */}
            <section className="p-6 rounded-xl border border-border bg-muted/50">
                <div className="flex items-center gap-3 mb-4">
                    <Shield className="w-6 h-6 text-accent" />
                    <h2 className="text-xl font-bold text-foreground">Current Status</h2>
                </div>
                <p className="text-muted-foreground">
                    The GreenLedger API currently runs without authentication for local development.
                    All endpoints are accessible without an API key.
                </p>
            </section>

            {/* Future Authentication */}
            <section className="space-y-4">
                <h2 className="text-2xl font-bold text-foreground flex items-center gap-2">
                    <Key className="w-6 h-6 text-accent" />
                    Future: API Key Authentication
                </h2>

                <p className="text-muted-foreground">
                    In production, you'll authenticate using an API key in the request headers:
                </p>

                <CodeBlock
                    code={`// Include API key in headers
const response = await fetch('http://localhost:8000/api/documents/', {
  headers: {
    'Authorization': 'Bearer YOUR_API_KEY',
    'Content-Type': 'application/json'
  }
})`}
                    language="typescript"
                />

                <CodeBlock
                    code={`# Python example
import requests

headers = {
    'Authorization': 'Bearer YOUR_API_KEY',
    'Content-Type': 'application/json'
}

response = requests.get(
    'http://localhost:8000/api/documents/',
    headers=headers
)`}
                    language="python"
                />

                <CodeBlock
                    code={`# cURL example
curl -X GET 'http://localhost:8000/api/documents/' \\
  -H 'Authorization: Bearer YOUR_API_KEY' \\
  -H 'Content-Type: application/json'`}
                    language="bash"
                />
            </section>

            {/* LLM API Keys */}
            <section className="space-y-4">
                <h2 className="text-2xl font-bold text-foreground flex items-center gap-2">
                    <Lock className="w-6 h-6 text-accent" />
                    LLM API Keys
                </h2>

                <p className="text-muted-foreground">
                    GreenLedger requires an LLM API key for AI features. Configure one of the following in your <code>.env</code> file:
                </p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="p-4 rounded-xl border border-border bg-surface">
                        <h4 className="font-semibold text-foreground mb-2">OpenAI</h4>
                        <CodeBlock
                            code={`OPENAI_API_KEY=sk-...`}
                            language="bash"
                        />
                    </div>
                    <div className="p-4 rounded-xl border border-border bg-surface">
                        <h4 className="font-semibold text-foreground mb-2">Google Gemini</h4>
                        <CodeBlock
                            code={`GOOGLE_API_KEY=...`}
                            language="bash"
                        />
                    </div>
                </div>
            </section>
        </motion.div>
    )
}
