'use client'

import { motion } from 'framer-motion'
import { Terminal, Package, Play, CheckCircle } from 'lucide-react'
import { CodeBlock } from '@/components/docs/CodeBlock'

export default function InstallationPage() {
    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="space-y-10"
        >
            <div>
                <h1 className="text-3xl font-bold text-foreground mb-2">Installation</h1>
                <p className="text-muted-foreground">
                    Get GreenLedger running locally in a few steps.
                </p>
            </div>

            {/* Prerequisites */}
            <section className="space-y-4">
                <h2 className="text-2xl font-bold text-foreground">Prerequisites</h2>
                <ul className="list-disc list-inside text-muted-foreground space-y-2">
                    <li>Python 3.10+</li>
                    <li>Node.js 18+</li>
                    <li>OpenAI API key or Google Gemini API key</li>
                </ul>
            </section>

            {/* Backend Setup */}
            <section className="space-y-4">
                <h2 className="text-2xl font-bold text-foreground flex items-center gap-2">
                    <Terminal className="w-6 h-6 text-accent" />
                    Backend Setup
                </h2>

                <div className="space-y-4">
                    <div>
                        <h4 className="font-medium text-foreground mb-2">1. Clone and navigate</h4>
                        <CodeBlock
                            code={`git clone https://github.com/greenledger/greenledger.git
cd greenledger/backend`}
                            language="bash"
                        />
                    </div>

                    <div>
                        <h4 className="font-medium text-foreground mb-2">2. Create virtual environment</h4>
                        <CodeBlock
                            code={`python -m venv venv
# Windows
.\\venv\\Scripts\\activate
# Mac/Linux
source venv/bin/activate`}
                            language="bash"
                        />
                    </div>

                    <div>
                        <h4 className="font-medium text-foreground mb-2">3. Install dependencies</h4>
                        <CodeBlock
                            code={`pip install -r requirements.txt`}
                            language="bash"
                        />
                    </div>

                    <div>
                        <h4 className="font-medium text-foreground mb-2">4. Configure environment</h4>
                        <CodeBlock
                            code={`# Create .env file
OPENAI_API_KEY=sk-your-key-here
# or
GOOGLE_API_KEY=your-gemini-key-here`}
                            language="bash"
                        />
                    </div>

                    <div>
                        <h4 className="font-medium text-foreground mb-2">5. Run the server</h4>
                        <CodeBlock
                            code={`python run.py
# Server starts at http://localhost:8000`}
                            language="bash"
                        />
                    </div>
                </div>
            </section>

            {/* Frontend Setup */}
            <section className="space-y-4">
                <h2 className="text-2xl font-bold text-foreground flex items-center gap-2">
                    <Package className="w-6 h-6 text-accent" />
                    Frontend Setup (Optional)
                </h2>

                <div className="space-y-4">
                    <div>
                        <h4 className="font-medium text-foreground mb-2">1. Navigate to frontend</h4>
                        <CodeBlock
                            code={`cd frontend`}
                            language="bash"
                        />
                    </div>

                    <div>
                        <h4 className="font-medium text-foreground mb-2">2. Install dependencies</h4>
                        <CodeBlock
                            code={`npm install`}
                            language="bash"
                        />
                    </div>

                    <div>
                        <h4 className="font-medium text-foreground mb-2">3. Start development server</h4>
                        <CodeBlock
                            code={`npm run dev
# Frontend starts at http://localhost:5173`}
                            language="bash"
                        />
                    </div>
                </div>
            </section>

            {/* Verify Installation */}
            <section className="space-y-4">
                <h2 className="text-2xl font-bold text-foreground flex items-center gap-2">
                    <CheckCircle className="w-6 h-6 text-accent" />
                    Verify Installation
                </h2>

                <p className="text-muted-foreground">
                    Test the API is running correctly:
                </p>

                <CodeBlock
                    code={`curl http://localhost:8000/api/health
# Response: {"status": "healthy"}`}
                    language="bash"
                />

                <div className="p-4 rounded-xl border border-accent/30 bg-accent/5">
                    <p className="text-sm text-accent font-medium">
                        ✓ You're ready to start using the API!
                    </p>
                </div>
            </section>
        </motion.div>
    )
}
