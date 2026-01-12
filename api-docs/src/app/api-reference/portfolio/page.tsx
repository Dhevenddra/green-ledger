'use client'

import { motion } from 'framer-motion'
import { Briefcase } from 'lucide-react'
import { EndpointCard, EndpointCardProps } from '@/components/docs/EndpointCard'

const portfolioEndpoints: EndpointCardProps[] = [
    {
        method: 'GET',
        path: '/api/portfolio/summary',
        summary: 'Get portfolio summary',
        description: 'Retrieve portfolio-level summary of all loans and ESG obligations. Returns aggregated statistics for executive dashboards.',
        parameters: [],
        responses: {
            '200': { description: 'Portfolio summary with document, clause, compliance, and alert counts' },
        },
    },
    {
        method: 'GET',
        path: '/api/portfolio/by-loan',
        summary: 'Get portfolio by loan',
        description: 'Get ESG summary grouped by loan/document. Shows compliance breakdown for each loan.',
        parameters: [],
        responses: {
            '200': { description: 'List of loans with compliance statistics' },
        },
    },
    {
        method: 'GET',
        path: '/api/portfolio/risk-summary',
        summary: 'Get risk summary',
        description: 'Get a summary of high-risk items (non-compliant obligations) for portfolio reporting.',
        parameters: [],
        responses: {
            '200': { description: 'List of non-compliant obligations with details' },
        },
    },
]

export default function PortfolioPage() {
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
                        <Briefcase className="w-5 h-5 text-accent" />
                    </div>
                    <h1 className="text-3xl font-bold text-foreground">Portfolio API</h1>
                </div>
                <p className="text-muted-foreground">
                    Portfolio-level analytics and risk reporting.
                </p>
            </div>

            <div className="p-5 rounded-xl border border-border bg-muted/50">
                <h3 className="font-semibold text-foreground mb-2">Use Cases</h3>
                <ul className="list-disc list-inside text-muted-foreground space-y-1 text-sm">
                    <li>Executive dashboards showing overall ESG compliance</li>
                    <li>Portfolio managers tracking loan-level obligations</li>
                    <li>Risk reporting for non-compliant items</li>
                    <li>Regulatory compliance reporting</li>
                </ul>
            </div>

            <div className="space-y-4">
                {portfolioEndpoints.map((endpoint, i) => (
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
