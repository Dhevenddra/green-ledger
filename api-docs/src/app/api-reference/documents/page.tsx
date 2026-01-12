'use client'

import { motion } from 'framer-motion'
import { FileText, Upload } from 'lucide-react'
import { EndpointCard, EndpointCardProps } from '@/components/docs/EndpointCard'

const documentsEndpoints: EndpointCardProps[] = [
    {
        method: 'POST',
        path: '/api/documents/upload',
        summary: 'Upload a document',
        description: 'Upload a loan document for ESG clause extraction. Supports PDF and text files.',
        parameters: [
            { name: 'file', in: 'body', required: true, schema: { type: 'file' }, description: 'The document file to upload' },
            { name: 'loan_id', in: 'body', required: false, schema: { type: 'string' }, description: 'Optional loan identifier' },
            { name: 'borrower', in: 'body', required: false, schema: { type: 'string' }, description: 'Optional borrower name' },
        ],
        responses: {
            '200': { description: 'Document uploaded and processing started' },
            '400': { description: 'Invalid file type or missing file' },
        },
    },
    {
        method: 'GET',
        path: '/api/documents/',
        summary: 'List all documents',
        description: 'Retrieve a list of all uploaded documents with their processing status.',
        parameters: [],
        responses: {
            '200': { description: 'List of documents' },
        },
    },
    {
        method: 'GET',
        path: '/api/documents/{document_id}',
        summary: 'Get document details',
        description: 'Retrieve details of a specific document including extracted clauses.',
        parameters: [
            { name: 'document_id', in: 'path', required: true, schema: { type: 'integer' }, description: 'The document ID' },
        ],
        responses: {
            '200': { description: 'Document details' },
            '404': { description: 'Document not found' },
        },
    },
    {
        method: 'DELETE',
        path: '/api/documents/{document_id}',
        summary: 'Delete a document',
        description: 'Delete a document and all associated clauses and obligations.',
        parameters: [
            { name: 'document_id', in: 'path', required: true, schema: { type: 'integer' }, description: 'The document ID to delete' },
        ],
        responses: {
            '200': { description: 'Document deleted successfully' },
            '404': { description: 'Document not found' },
        },
    },
    {
        method: 'POST',
        path: '/api/documents/reset-all',
        summary: 'Reset all data',
        description: 'Delete all documents, clauses, obligations, metrics, and reset the vector store. Use with caution.',
        parameters: [],
        responses: {
            '200': { description: 'All data reset successfully' },
        },
    },
]

export default function DocumentsPage() {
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
                        <FileText className="w-5 h-5 text-accent" />
                    </div>
                    <h1 className="text-3xl font-bold text-foreground">Documents API</h1>
                </div>
                <p className="text-muted-foreground">
                    Upload, manage, and process loan documents for ESG clause extraction.
                </p>
            </div>

            <div className="space-y-4">
                {documentsEndpoints.map((endpoint, i) => (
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
