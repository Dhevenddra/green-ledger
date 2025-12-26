/**
 * Data Context
 * 
 * Global state management for real-time sync across all pages.
 * Implements polling and manual refresh capabilities.
 */
import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react'
import { portfolioApi, complianceApi, clausesApi, documentsApi } from '../services/api'

// Polling interval in milliseconds (30 seconds)
const POLL_INTERVAL = 30000

interface PortfolioSummary {
    documents: { total: number; processed: number; pending: number }
    clauses: { total: number; environmental: number; social: number; governance: number }
    compliance: { compliant: number; non_compliant: number; pending: number; compliance_rate: number }
    alerts: { active: number }
}

interface Document {
    id: number
    filename: string
    loan_id: string
    borrower: string
    processed: boolean
    page_count: number
    clause_count: number
}

interface Alert {
    id: number
    message: string
    alert_type: string
    due_date: string | null
    is_resolved: boolean
}

interface ClauseStats {
    total: number
    by_category: Record<string, number>
    by_review_status: Record<string, number>
    average_confidence: number
}

interface DataContextType {
    // Data
    portfolioSummary: PortfolioSummary | null
    documents: Document[]
    alerts: Alert[]
    clauseStats: ClauseStats | null

    // Loading states
    loading: boolean
    lastRefresh: Date | null

    // Actions
    refresh: () => Promise<void>
    refreshPortfolio: () => Promise<void>
    refreshDocuments: () => Promise<void>
    refreshAlerts: () => Promise<void>
    refreshClauseStats: () => Promise<void>

    // Polling control
    isPolling: boolean
    setPolling: (enabled: boolean) => void
}

const DataContext = createContext<DataContextType | undefined>(undefined)

export function DataProvider({ children }: { children: React.ReactNode }) {
    // Data state
    const [portfolioSummary, setPortfolioSummary] = useState<PortfolioSummary | null>(null)
    const [documents, setDocuments] = useState<Document[]>([])
    const [alerts, setAlerts] = useState<Alert[]>([])
    const [clauseStats, setClauseStats] = useState<ClauseStats | null>(null)

    // UI state
    const [loading, setLoading] = useState(true)
    const [lastRefresh, setLastRefresh] = useState<Date | null>(null)
    const [isPolling, setIsPolling] = useState(true)

    // Polling interval ref
    const pollIntervalRef = useRef<NodeJS.Timeout | null>(null)

    // Individual refresh functions
    const refreshPortfolio = useCallback(async () => {
        try {
            const data = await portfolioApi.summary()
            setPortfolioSummary(data)
        } catch (error) {
            console.error('Failed to refresh portfolio:', error)
        }
    }, [])

    const refreshDocuments = useCallback(async () => {
        try {
            const data = await documentsApi.list()
            setDocuments(data.documents || [])
        } catch (error) {
            console.error('Failed to refresh documents:', error)
        }
    }, [])

    const refreshAlerts = useCallback(async () => {
        try {
            const data = await complianceApi.alerts()
            setAlerts(data.alerts || [])
        } catch (error) {
            console.error('Failed to refresh alerts:', error)
        }
    }, [])

    const refreshClauseStats = useCallback(async () => {
        try {
            const data = await clausesApi.stats()
            setClauseStats(data)
        } catch (error) {
            console.error('Failed to refresh clause stats:', error)
        }
    }, [])

    // Full refresh - all data
    const refresh = useCallback(async () => {
        setLoading(true)
        try {
            await Promise.all([
                refreshPortfolio(),
                refreshDocuments(),
                refreshAlerts(),
                refreshClauseStats(),
            ])
            setLastRefresh(new Date())
        } catch (error) {
            console.error('Failed to refresh data:', error)
        } finally {
            setLoading(false)
        }
    }, [refreshPortfolio, refreshDocuments, refreshAlerts, refreshClauseStats])

    // Initial load
    useEffect(() => {
        refresh()
    }, [refresh])

    // Polling effect
    useEffect(() => {
        if (isPolling) {
            pollIntervalRef.current = setInterval(() => {
                refresh()
            }, POLL_INTERVAL)
        }

        return () => {
            if (pollIntervalRef.current) {
                clearInterval(pollIntervalRef.current)
            }
        }
    }, [isPolling, refresh])

    // Visibility change detection - refresh when tab becomes visible
    useEffect(() => {
        const handleVisibilityChange = () => {
            if (document.visibilityState === 'visible') {
                refresh()
            }
        }

        document.addEventListener('visibilitychange', handleVisibilityChange)
        return () => {
            document.removeEventListener('visibilitychange', handleVisibilityChange)
        }
    }, [refresh])

    const setPolling = useCallback((enabled: boolean) => {
        setIsPolling(enabled)
    }, [])

    const value: DataContextType = {
        portfolioSummary,
        documents,
        alerts,
        clauseStats,
        loading,
        lastRefresh,
        refresh,
        refreshPortfolio,
        refreshDocuments,
        refreshAlerts,
        refreshClauseStats,
        isPolling,
        setPolling,
    }

    return (
        <DataContext.Provider value={value}>
            {children}
        </DataContext.Provider>
    )
}

export function useData() {
    const context = useContext(DataContext)
    if (context === undefined) {
        throw new Error('useData must be used within a DataProvider')
    }
    return context
}
