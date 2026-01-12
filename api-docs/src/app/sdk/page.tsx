'use client'

import { motion } from 'framer-motion'
import { useState } from 'react'
import { Code, Terminal, FileCode } from 'lucide-react'
import { CodeBlock } from '@/components/docs/CodeBlock'
import { cn } from '@/lib/utils'

const sdkExamples = {
    typescript: {
        title: 'TypeScript/JavaScript',
        icon: FileCode,
        install: 'npm install axios',
        code: `import axios from 'axios'

const api = axios.create({
  baseURL: 'http://localhost:8000/api',
  headers: { 'Content-Type': 'application/json' }
})

// Upload a document
async function uploadDocument(file: File, loanId?: string) {
  const formData = new FormData()
  formData.append('file', file)
  if (loanId) formData.append('loan_id', loanId)
  
  const { data } = await api.post('/documents/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })
  return data
}

// Get all clauses
async function getClauses(category?: string) {
  const { data } = await api.get('/clauses/', {
    params: { category }
  })
  return data.clauses
}

// Review a clause
async function reviewClause(clauseId: number, status: 'APPROVED' | 'REJECTED') {
  const { data } = await api.patch(\`/clauses/\${clauseId}/review\`, {
    review_status: status
  })
  return data
}

// Create obligation from clause
async function createObligation(clauseId: number, kpi: string, targetValue: string) {
  const { data } = await api.post('/compliance/obligations', {
    clause_id: clauseId,
    kpi,
    target_value: targetValue
  })
  return data
}

// Chat with documents
async function chat(query: string) {
  const { data } = await api.post('/chat/', { query })
  return data
}

// Usage
const clauses = await getClauses('Environmental')
console.log(clauses)`,
    },
    python: {
        title: 'Python',
        icon: Terminal,
        install: 'pip install requests',
        code: `import requests
from typing import Optional, Dict, Any

class GreenLedgerClient:
    def __init__(self, base_url: str = "http://localhost:8000/api"):
        self.base_url = base_url
        self.session = requests.Session()
        self.session.headers.update({"Content-Type": "application/json"})
    
    def upload_document(self, file_path: str, loan_id: Optional[str] = None) -> Dict[str, Any]:
        """Upload a document for ESG extraction."""
        with open(file_path, "rb") as f:
            files = {"file": f}
            data = {"loan_id": loan_id} if loan_id else {}
            response = self.session.post(
                f"{self.base_url}/documents/upload",
                files=files,
                data=data
            )
        return response.json()
    
    def get_clauses(self, category: Optional[str] = None) -> list:
        """Get all ESG clauses."""
        params = {"category": category} if category else {}
        response = self.session.get(f"{self.base_url}/clauses/", params=params)
        return response.json()["clauses"]
    
    def review_clause(self, clause_id: int, status: str) -> Dict[str, Any]:
        """Review a clause (APPROVED or REJECTED)."""
        response = self.session.patch(
            f"{self.base_url}/clauses/{clause_id}/review",
            json={"review_status": status}
        )
        return response.json()
    
    def create_obligation(self, clause_id: int, kpi: str, target_value: str) -> Dict[str, Any]:
        """Create an obligation from a clause."""
        response = self.session.post(
            f"{self.base_url}/compliance/obligations",
            json={"clause_id": clause_id, "kpi": kpi, "target_value": target_value}
        )
        return response.json()
    
    def chat(self, query: str) -> Dict[str, Any]:
        """Chat with your documents using RAG."""
        response = self.session.post(f"{self.base_url}/chat/", json={"query": query})
        return response.json()

# Usage
client = GreenLedgerClient()
clauses = client.get_clauses(category="Environmental")
print(clauses)`,
    },
}

export default function SdkPage() {
    const [activeTab, setActiveTab] = useState<'typescript' | 'python'>('typescript')

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="space-y-8"
        >
            <div>
                <h1 className="text-3xl font-bold text-foreground mb-2">SDK Examples</h1>
                <p className="text-muted-foreground">
                    Ready-to-use code snippets for integrating with the GreenLedger API.
                </p>
            </div>

            {/* Language tabs */}
            <div className="flex gap-2 border-b border-border pb-2">
                {Object.entries(sdkExamples).map(([key, sdk]) => (
                    <button
                        key={key}
                        onClick={() => setActiveTab(key as 'typescript' | 'python')}
                        className={cn(
                            'flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors',
                            activeTab === key
                                ? 'bg-accent/10 text-accent'
                                : 'text-muted-foreground hover:text-foreground hover:bg-muted'
                        )}
                    >
                        <sdk.icon className="w-4 h-4" />
                        {sdk.title}
                    </button>
                ))}
            </div>

            {/* SDK content */}
            <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-6"
            >
                <div className="p-4 rounded-xl border border-border bg-muted/50">
                    <h3 className="font-semibold text-foreground mb-2">Installation</h3>
                    <CodeBlock
                        code={sdkExamples[activeTab].install}
                        language="bash"
                    />
                </div>

                <div>
                    <h3 className="font-semibold text-foreground mb-3">Full SDK Example</h3>
                    <CodeBlock
                        code={sdkExamples[activeTab].code}
                        language={activeTab === 'python' ? 'python' : 'typescript'}
                    />
                </div>
            </motion.div>
        </motion.div>
    )
}
