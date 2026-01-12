'use client'

import { motion } from 'framer-motion'
import { CheckCircle } from 'lucide-react'
import { EndpointCard, EndpointCardProps } from '@/components/docs/EndpointCard'

const complianceEndpoints: EndpointCardProps[] = [
    {
        method: 'POST',
        path: '/api/compliance/obligations',
        summary: 'Create an obligation',
        description: 'Create a trackable ESG obligation from an approved clause. This is the human-in-the-loop step that operationalizes extracted clauses.',
        parameters: [
            { name: 'clause_id', in: 'body', required: true, schema: { type: 'integer' }, description: 'ID of the clause to create obligation from' },
            { name: 'kpi', in: 'body', required: false, schema: { type: 'string' }, description: 'Key Performance Indicator name' },
            { name: 'target_value', in: 'body', required: false, schema: { type: 'string' }, description: 'Target value to achieve' },
            { name: 'deadline', in: 'body', required: false, schema: { type: 'datetime' }, description: 'Deadline for compliance' },
            { name: 'penalty', in: 'body', required: false, schema: { type: 'string' }, description: 'Penalty for non-compliance' },
        ],
        responses: {
            '200': { description: 'Obligation created successfully' },
            '400': { description: 'Obligation already exists for this clause' },
            '404': { description: 'Clause not found' },
        },
    },
    {
        method: 'GET',
        path: '/api/compliance/obligations',
        summary: 'List obligations',
        description: 'Retrieve all ESG obligations with optional filtering.',
        parameters: [
            { name: 'loan_id', in: 'query', required: false, schema: { type: 'string' }, description: 'Filter by loan ID' },
            { name: 'status', in: 'query', required: false, schema: { type: 'string' }, description: 'Filter by compliance status' },
        ],
        responses: {
            '200': { description: 'List of obligations with compliance counts' },
        },
    },
    {
        method: 'POST',
        path: '/api/compliance/metrics',
        summary: 'Upload a metric',
        description: 'Upload a metric value for an obligation to determine compliance status.',
        parameters: [
            { name: 'obligation_id', in: 'body', required: true, schema: { type: 'integer' }, description: 'ID of the obligation' },
            { name: 'metric_name', in: 'body', required: true, schema: { type: 'string' }, description: 'Name of the metric' },
            { name: 'reported_value', in: 'body', required: true, schema: { type: 'string' }, description: 'The reported metric value' },
            { name: 'report_date', in: 'body', required: false, schema: { type: 'datetime' }, description: 'Date of the report' },
        ],
        responses: {
            '200': { description: 'Metric uploaded and compliance calculated' },
            '404': { description: 'Obligation not found' },
        },
    },
    {
        method: 'GET',
        path: '/api/compliance/metrics/{obligation_id}',
        summary: 'Get metrics for obligation',
        description: 'Retrieve all metrics uploaded for a specific obligation.',
        parameters: [
            { name: 'obligation_id', in: 'path', required: true, schema: { type: 'integer' }, description: 'The obligation ID' },
        ],
        responses: {
            '200': { description: 'List of metrics' },
            '404': { description: 'Obligation not found' },
        },
    },
]

export default function CompliancePage() {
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
                        <CheckCircle className="w-5 h-5 text-accent" />
                    </div>
                    <h1 className="text-3xl font-bold text-foreground">Compliance API</h1>
                </div>
                <p className="text-muted-foreground">
                    Track ESG obligations and upload compliance metrics.
                </p>
            </div>

            <div className="grid grid-cols-2 gap-4">
                <div className="p-4 rounded-xl border border-border bg-surface">
                    <h4 className="font-semibold text-foreground mb-2">Compliance Statuses</h4>
                    <ul className="text-sm text-muted-foreground space-y-1">
                        <li><span className="text-accent font-medium">COMPLIANT</span> - Metric meets target</li>
                        <li><span className="text-red-500 font-medium">NON_COMPLIANT</span> - Metric below target</li>
                        <li><span className="text-yellow-500 font-medium">PENDING</span> - Awaiting metric upload</li>
                        <li><span className="text-muted-foreground font-medium">DATA_MISSING</span> - No data available</li>
                    </ul>
                </div>
                <div className="p-4 rounded-xl border border-border bg-surface">
                    <h4 className="font-semibold text-foreground mb-2">Workflow</h4>
                    <ol className="list-decimal list-inside text-sm text-muted-foreground space-y-1">
                        <li>Create obligation from approved clause</li>
                        <li>Upload metric value</li>
                        <li>System calculates compliance</li>
                        <li>Alerts generated if non-compliant</li>
                    </ol>
                </div>
            </div>

            <div className="space-y-4">
                {complianceEndpoints.map((endpoint, i) => (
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
