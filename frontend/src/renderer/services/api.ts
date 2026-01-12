/**
 * API Service
 * 
 * Handles all communication with the FastAPI backend.
 */
import axios from 'axios'

const API_BASE = 'http://localhost:8000/api'

const api = axios.create({
    baseURL: API_BASE,
    timeout: 30000,
    headers: {
        'Content-Type': 'application/json',
    },
})

// Documents API
export const documentsApi = {
    upload: async (file: File, loanId?: string, borrower?: string) => {
        const formData = new FormData()
        formData.append('file', file)
        if (loanId) formData.append('loan_id', loanId)
        if (borrower) formData.append('borrower', borrower)

        const response = await api.post('/documents/upload', formData, {
            headers: { 'Content-Type': 'multipart/form-data' },
        })
        return response.data
    },

    list: async () => {
        const response = await api.get('/documents/')
        return response.data
    },

    get: async (id: number) => {
        const response = await api.get(`/documents/${id}`)
        return response.data
    },

    delete: async (id: number) => {
        const response = await api.delete(`/documents/${id}`)
        return response.data
    },

    reprocess: async (id: number) => {
        const response = await api.post(`/documents/${id}/reprocess`)
        return response.data
    },

    resetAll: async () => {
        const response = await api.post('/documents/reset-all')
        return response.data
    },
}

// Clauses API
export const clausesApi = {
    list: async (params?: {
        document_id?: number
        category?: string
        review_status?: string
        min_confidence?: number
    }) => {
        const response = await api.get('/clauses/', { params })
        return response.data
    },

    get: async (id: number) => {
        const response = await api.get(`/clauses/${id}`)
        return response.data
    },

    review: async (id: number, status: string) => {
        const response = await api.patch(`/clauses/${id}/review`, {
            review_status: status,
        })
        return response.data
    },

    stats: async (documentId?: number) => {
        const response = await api.get('/clauses/stats/summary', {
            params: { document_id: documentId },
        })
        return response.data
    },
}

// Chat API
export const chatApi = {
    query: async (
        question: string,
        scope?: { loan_id?: string; document_id?: number },
        category?: string
    ) => {
        const response = await api.post('/chat/query', {
            question,
            loan_id: scope?.loan_id,
            document_id: scope?.document_id,
            category,
        })
        return response.data
    },

    examples: async () => {
        const response = await api.get('/chat/examples')
        return response.data
    },
}

// Compliance API
export const complianceApi = {
    createObligation: async (data: {
        clause_id: number
        kpi?: string
        target_value?: string
        deadline?: string
        frequency?: string
        penalty?: string
    }) => {
        // Filter out empty strings and undefined values
        const cleanData: Record<string, unknown> = { clause_id: data.clause_id }
        if (data.kpi) cleanData.kpi = data.kpi
        if (data.target_value) cleanData.target_value = data.target_value
        // Convert date string to ISO datetime format for backend
        if (data.deadline) {
            // Parse date string (YYYY-MM-DD) and convert to ISO datetime
            cleanData.deadline = new Date(data.deadline).toISOString()
        }
        if (data.frequency) cleanData.frequency = data.frequency
        if (data.penalty) cleanData.penalty = data.penalty

        const response = await api.post('/compliance/obligations', cleanData)
        return response.data
    },

    obligations: async (loanId?: string, status?: string) => {
        const response = await api.get('/compliance/obligations', {
            params: { loan_id: loanId, status },
        })
        return response.data
    },


    uploadMetric: async (data: {
        obligation_id: number
        metric_name: string
        reported_value: string
        report_date: string
    }) => {
        const response = await api.post('/compliance/metrics', data)
        return response.data
    },

    uploadMetricsCsv: async (file: File) => {
        const formData = new FormData()
        formData.append('file', file)

        const response = await api.post('/compliance/metrics/csv', formData, {
            headers: { 'Content-Type': 'multipart/form-data' },
        })
        return response.data
    },

    alerts: async (includeResolved = false) => {
        const response = await api.get('/compliance/alerts', {
            params: { include_resolved: includeResolved },
        })
        return response.data
    },

    resolveAlert: async (id: number) => {
        const response = await api.patch(`/compliance/alerts/${id}/resolve`)
        return response.data
    },
}

// Portfolio API
export const portfolioApi = {
    summary: async () => {
        const response = await api.get('/portfolio/summary')
        return response.data
    },

    byLoan: async () => {
        const response = await api.get('/portfolio/by-loan')
        return response.data
    },

    riskSummary: async () => {
        const response = await api.get('/portfolio/risk-summary')
        return response.data
    },
}

// Health check
export const healthCheck = async () => {
    try {
        const response = await api.get('/health')
        return response.data
    } catch {
        return { status: 'offline' }
    }
}

export default api
