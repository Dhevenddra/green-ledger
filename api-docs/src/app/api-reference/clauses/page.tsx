'use client'

import { motion } from 'framer-motion'
import { Leaf } from 'lucide-react'
import { EndpointCard, EndpointCardProps } from '@/components/docs/EndpointCard'

const clausesEndpoints: EndpointCardProps[] = [
    {
        method: 'GET',
        path: '/api/clauses/',
        summary: 'List ESG clauses',
        description: 'Retrieve all extracted ESG clauses with optional filtering by category and review status.',
        parameters: [
            { name: 'category', in: 'query', required: false, schema: { type: 'string' }, description: 'Filter by ESG category (Environmental, Social, Governance)' },
            { name: 'review_status', in: 'query', required: false, schema: { type: 'string' }, description: 'Filter by review status (REQUIRES_REVIEW, APPROVED, REJECTED)' },
        ],
        responses: {
            '200': { description: 'List of ESG clauses' },
        },
    },
    {
        method: 'GET',
        path: '/api/clauses/{clause_id}',
        summary: 'Get clause details',
        description: 'Retrieve details of a specific ESG clause.',
        parameters: [
            { name: 'clause_id', in: 'path', required: true, schema: { type: 'integer' }, description: 'The clause ID' },
        ],
        responses: {
            '200': { description: 'Clause details' },
            '404': { description: 'Clause not found' },
        },
    },
    {
        method: 'PATCH',
        path: '/api/clauses/{clause_id}/review',
        summary: 'Review a clause',
        description: 'Update the review status of an ESG clause. This is the human-in-the-loop approval step.',
        parameters: [
            { name: 'clause_id', in: 'path', required: true, schema: { type: 'integer' }, description: 'The clause ID to review' },
            { name: 'review_status', in: 'body', required: true, schema: { type: 'string' }, description: 'New status: APPROVED or REJECTED' },
        ],
        responses: {
            '200': { description: 'Clause review status updated' },
            '404': { description: 'Clause not found' },
        },
    },
    {
        method: 'GET',
        path: '/api/clauses/stats',
        summary: 'Get clause statistics',
        description: 'Retrieve statistics about ESG clauses grouped by category and review status.',
        parameters: [],
        responses: {
            '200': { description: 'Clause statistics' },
        },
    },
]

export default function ClausesPage() {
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
                        <Leaf className="w-5 h-5 text-accent" />
                    </div>
                    <h1 className="text-3xl font-bold text-foreground">Clauses API</h1>
                </div>
                <p className="text-muted-foreground">
                    Manage extracted ESG clauses and perform human-in-the-loop review.
                </p>
            </div>

            <div className="space-y-4">
                {clausesEndpoints.map((endpoint, i) => (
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
