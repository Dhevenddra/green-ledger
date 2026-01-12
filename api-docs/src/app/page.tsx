'use client'

import { motion } from 'framer-motion'
import Link from 'next/link'
import {
  ArrowRight,
  FileText,
  Leaf,
  MessageSquare,
  CheckCircle,
  Briefcase,
  Zap,
  Shield,
  Code
} from 'lucide-react'
import { cn } from '@/lib/utils'

const features = [
  {
    icon: FileText,
    title: 'Document Processing',
    description: 'Upload and process loan documents with AI-powered ESG clause extraction.',
  },
  {
    icon: Leaf,
    title: 'ESG Clause Detection',
    description: 'Automatically identify Environmental, Social, and Governance obligations.',
  },
  {
    icon: MessageSquare,
    title: 'AI Chat (RAG)',
    description: 'Query your documents using natural language with retrieval-augmented generation.',
  },
  {
    icon: CheckCircle,
    title: 'Compliance Tracking',
    description: 'Track obligations, upload metrics, and monitor compliance status.',
  },
  {
    icon: Briefcase,
    title: 'Portfolio Analytics',
    description: 'Get portfolio-level insights and risk summaries across all loans.',
  },
  {
    icon: Shield,
    title: 'Human-in-the-Loop',
    description: 'Review and approve AI-extracted clauses before operationalizing.',
  },
]

const quickLinks = [
  { title: 'Getting Started', href: '/overview', icon: Zap },
  { title: 'API Reference', href: '/api-reference', icon: Code },
  { title: 'Authentication', href: '/authentication', icon: Shield },
]

export default function HomePage() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="space-y-40 px-6 md:px-12 lg:px-20"
    >
      {/* Hero */}
      <section className="flex flex-col items-center text-center pt-24 pb-24">
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.1 }}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-accent/10 text-accent text-sm font-medium mb-8"
        >
          <Leaf className="w-4 h-4" />
          <span>GreenLedger API v1.0</span>
        </motion.div>

        <h1 className="text-4xl md:text-6xl font-bold leading-tight max-w-4xl mb-8">
          Build ESG Compliance<br />
          <span className="text-accent">Into Your Workflow</span>
        </h1>

        <p className="text-lg text-muted-foreground leading-relaxed max-w-2xl mb-12">
          Complete REST API for document processing, ESG clause extraction,
          compliance tracking, and AI-powered document Q&A.
        </p>

        <div className="flex items-center justify-center gap-6">
          <Link
            href="/overview"
            className={cn(
              'inline-flex items-center gap-2 px-8 py-3 rounded-full font-medium text-lg',
              'border border-border text-foreground hover:bg-muted transition-colors'
            )}
          >
            Get Started
            <ArrowRight className="w-5 h-5" />
          </Link>

          <Link
            href="/api-reference"
            className={cn(
              'inline-flex items-center gap-2 px-8 py-3 rounded-full font-medium text-lg',
              'border border-border text-foreground hover:bg-muted transition-colors'
            )}
          >
            API Reference
          </Link>
        </div>
      </section>

      {/* Quick Links */}
      <section>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
          {quickLinks.map((link, i) => (
            <motion.div
              key={link.href}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 + i * 0.1 }}
            >
              <Link
                href={link.href}
                className={cn(
                  'flex items-center gap-4 p-6 rounded-xl border border-border bg-surface',
                  'hover:border-accent/30 hover:shadow-card transition-all group'
                )}
              >
                <div className="w-12 h-12 rounded-lg bg-accent/10 flex items-center justify-center group-hover:bg-accent/20 transition-colors">
                  <link.icon className="w-6 h-6 text-accent" />
                </div>

                <span className="font-medium text-lg text-foreground">{link.title}</span>

                <ArrowRight className="w-5 h-5 text-muted-foreground ml-auto group-hover:translate-x-1 transition-transform" />
              </Link>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section>
        <h2 className="text-3xl font-bold mb-12">API Capabilities</h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
          {features.map((feature, i) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 + i * 0.05 }}
              className="p-10 rounded-xl border border-border bg-surface hover:border-accent/30 transition-colors"
            >
              <div className="w-12 h-12 rounded-lg bg-accent/10 flex items-center justify-center mb-6">
                <feature.icon className="w-6 h-6 text-accent" />
              </div>

              <h3 className="text-xl font-semibold mb-3">{feature.title}</h3>

              <p className="text-muted-foreground leading-relaxed">
                {feature.description}
              </p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Base URL */}
      <section>
        <div className="p-10 rounded-2xl border border-border bg-muted/50">
          <h3 className="text-lg font-semibold mb-4">Base URL</h3>

          <code className="text-accent font-mono text-xl">
            http://localhost:8000/api
          </code>

          <p className="text-muted-foreground mt-4">
            All API endpoints are prefixed with this base URL.
          </p>
        </div>
      </section>
    </motion.div>
  )
}
