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
      className="space-y-12"
    >
      {/* Hero */}
      <div className="text-center">
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.1 }}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-accent/10 text-accent text-sm font-medium mb-6"
        >
          <Leaf className="w-4 h-4" />
          <span>GreenLedger API v1.0</span>
        </motion.div>

        <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-4">
          Build ESG Compliance<br />
          <span className="text-accent">Into Your Workflow</span>
        </h1>

        <p className="text-lg text-muted-foreground max-w-2xl mx-auto mb-8">
          Complete REST API for document processing, ESG clause extraction,
          compliance tracking, and AI-powered document Q&A.
        </p>

        <div className="flex items-center justify-center gap-4">
          <Link
            href="/overview"
            className={cn(
              'inline-flex items-center gap-2 px-6 py-3 rounded-full font-medium',
              'bg-accent text-white hover:bg-accent-dark transition-colors'
            )}
          >
            Get Started
            <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            href="/api-reference"
            className={cn(
              'inline-flex items-center gap-2 px-6 py-3 rounded-full font-medium',
              'border border-border text-foreground hover:bg-muted transition-colors'
            )}
          >
            API Reference
          </Link>
        </div>
      </div>

      {/* Quick Links */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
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
                'flex items-center gap-4 p-4 rounded-xl border border-border bg-surface',
                'hover:border-accent/30 hover:shadow-card transition-all group'
              )}
            >
              <div className="w-10 h-10 rounded-lg bg-accent/10 flex items-center justify-center group-hover:bg-accent/20 transition-colors">
                <link.icon className="w-5 h-5 text-accent" />
              </div>
              <span className="font-medium text-foreground">{link.title}</span>
              <ArrowRight className="w-4 h-4 text-muted-foreground ml-auto group-hover:translate-x-1 transition-transform" />
            </Link>
          </motion.div>
        ))}
      </div>

      {/* Features */}
      <div>
        <h2 className="text-2xl font-bold text-foreground mb-6">API Capabilities</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {features.map((feature, i) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 + i * 0.05 }}
              className={cn(
                'p-5 rounded-xl border border-border bg-surface',
                'hover:border-accent/30 transition-colors'
              )}
            >
              <div className="w-10 h-10 rounded-lg bg-accent/10 flex items-center justify-center mb-4">
                <feature.icon className="w-5 h-5 text-accent" />
              </div>
              <h3 className="font-semibold text-foreground mb-2">{feature.title}</h3>
              <p className="text-sm text-muted-foreground">{feature.description}</p>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Base URL */}
      <div className="p-6 rounded-xl border border-border bg-muted/50">
        <h3 className="font-semibold text-foreground mb-2">Base URL</h3>
        <code className="text-accent font-mono">http://localhost:8000/api</code>
        <p className="text-sm text-muted-foreground mt-2">
          All API endpoints are prefixed with this base URL.
        </p>
      </div>
    </motion.div>
  )
}
