/**
 * ESG Clauses Page
 * 
 * Lists all extracted ESG clauses with filtering and review options.
 * Triggers global data refresh after review actions.
 */
import React, { useEffect, useState } from 'react'
import {
    Leaf,
    Users,
    Building2,
    CheckCircle,
    AlertCircle,
    Eye,
    ThumbsUp,
    ThumbsDown,
    RefreshCw,
} from 'lucide-react'
import { clausesApi } from '../services/api'
import { useData } from '../context/DataContext'

interface Clause {
    id: number
    document_id: number
    category: string
    text: string
    page_number: number
    confidence: number
    review_status: string
    extraction_date: string
    document_filename: string
}

export default function ClausesPage() {
    const { refresh: globalRefresh } = useData()
    const [clauses, setClauses] = useState<Clause[]>([])
    const [loading, setLoading] = useState(true)
    const [reviewLoading, setReviewLoading] = useState(false)
    const [filter, setFilter] = useState({
        category: '',
        review_status: '',
    })
    const [selectedClause, setSelectedClause] = useState<Clause | null>(null)

    useEffect(() => {
        loadClauses()
    }, [filter])

    const loadClauses = async () => {
        try {
            const data = await clausesApi.list({
                category: filter.category || undefined,
                review_status: filter.review_status || undefined,
            })
            setClauses(data.clauses || [])
        } catch (error) {
            console.error('Failed to load clauses:', error)
        } finally {
            setLoading(false)
        }
    }

    const handleReview = async (clauseId: number, status: string) => {
        setReviewLoading(true)
        try {
            await clausesApi.review(clauseId, status)
            await loadClauses()
            setSelectedClause(null)
            // Trigger global refresh so Dashboard and other pages update
            await globalRefresh()
        } catch (error) {
            console.error('Failed to review clause:', error)
        } finally {
            setReviewLoading(false)
        }
    }

    const getCategoryIcon = (category: string) => {
        switch (category) {
            case 'Environmental': return <Leaf className="w-4 h-4" />
            case 'Social': return <Users className="w-4 h-4" />
            case 'Governance': return <Building2 className="w-4 h-4" />
            default: return null
        }
    }

    const getCategoryBadge = (category: string) => {
        switch (category) {
            case 'Environmental': return 'badge-environmental'
            case 'Social': return 'badge-social'
            case 'Governance': return 'badge-governance'
            default: return ''
        }
    }

    const getConfidenceClass = (confidence: number) => {
        if (confidence >= 0.8) return 'confidence-high'
        if (confidence >= 0.6) return 'confidence-medium'
        return 'confidence-low'
    }

    return (
        <div className="space-y-6 animate-fade-in">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-white">ESG Clauses</h1>
                    <p className="text-dark-400 mt-1">
                        Review and verify extracted ESG obligations
                    </p>
                </div>
                <div className="flex items-center gap-4">
                    <button
                        onClick={loadClauses}
                        disabled={loading}
                        className="flex items-center gap-2 px-4 py-2 bg-dark-800 hover:bg-dark-700 disabled:opacity-50 rounded-lg text-white transition-colors"
                    >
                        <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                        Refresh
                    </button>
                    <div className="text-right">
                        <p className="text-2xl font-bold text-white">{clauses.length}</p>
                        <p className="text-dark-400 text-sm">clauses extracted</p>
                    </div>
                </div>
            </div>

            {/* Filters */}
            <div className="glass rounded-xl p-4">
                <div className="flex items-center gap-4">
                    <select
                        value={filter.category}
                        onChange={(e) => setFilter(f => ({ ...f, category: e.target.value }))}
                        className="px-4 py-2 bg-dark-800 border border-dark-600 rounded-lg text-white focus:outline-none focus:border-primary-500"
                    >
                        <option value="">All Categories</option>
                        <option value="Environmental">Environmental</option>
                        <option value="Social">Social</option>
                        <option value="Governance">Governance</option>
                    </select>

                    <select
                        value={filter.review_status}
                        onChange={(e) => setFilter(f => ({ ...f, review_status: e.target.value }))}
                        className="px-4 py-2 bg-dark-800 border border-dark-600 rounded-lg text-white focus:outline-none focus:border-primary-500"
                    >
                        <option value="">All Status</option>
                        <option value="APPROVED">Approved</option>
                        <option value="REQUIRES_REVIEW">Needs Review</option>
                        <option value="REJECTED">Rejected</option>
                    </select>
                </div>
            </div>

            {/* Clauses List */}
            <div className="space-y-4">
                {loading ? (
                    <div className="glass rounded-xl p-12 text-center">
                        <div className="loading-pulse inline-block">
                            <Leaf className="w-8 h-8 text-primary-500" />
                        </div>
                    </div>
                ) : clauses.length === 0 ? (
                    <div className="glass rounded-xl p-12 text-center">
                        <Eye className="w-12 h-12 text-dark-500 mx-auto mb-4" />
                        <p className="text-dark-400">No ESG clauses found</p>
                        <p className="text-dark-500 text-sm mt-1">Upload documents to extract ESG obligations</p>
                    </div>
                ) : (
                    clauses.map((clause) => (
                        <div
                            key={clause.id}
                            className="glass rounded-xl p-6 card-hover cursor-pointer"
                            onClick={() => setSelectedClause(clause)}
                        >
                            <div className="flex items-start justify-between gap-4">
                                <div className="flex-1">
                                    {/* Category & Status */}
                                    <div className="flex items-center gap-2 mb-3">
                                        <span className={`px-3 py-1 rounded-full text-xs flex items-center gap-1 ${getCategoryBadge(clause.category)}`}>
                                            {getCategoryIcon(clause.category)}
                                            {clause.category}
                                        </span>
                                        <span className={`px-3 py-1 rounded-full text-xs ${clause.review_status === 'APPROVED' ? 'badge-compliant' :
                                            clause.review_status === 'REJECTED' ? 'badge-non-compliant' :
                                                'badge-pending'
                                            }`}>
                                            {clause.review_status}
                                        </span>
                                    </div>

                                    {/* Text */}
                                    <p className="text-white line-clamp-3">{clause.text}</p>

                                    {/* Metadata */}
                                    <div className="flex items-center gap-4 mt-3 text-sm text-dark-400">
                                        <span>{clause.document_filename}</span>
                                        <span>Page {clause.page_number}</span>
                                        <span className={getConfidenceClass(clause.confidence)}>
                                            {Math.round(clause.confidence * 100)}% confidence
                                        </span>
                                    </div>
                                </div>

                                {clause.review_status === 'REQUIRES_REVIEW' && (
                                    <AlertCircle className="w-5 h-5 text-amber-400 flex-shrink-0" />
                                )}
                            </div>
                        </div>
                    ))
                )}
            </div>

            {/* Detail Modal */}
            {selectedClause && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-8">
                    <div className="glass rounded-2xl max-w-3xl w-full max-h-[80vh] overflow-auto">
                        <div className="p-6 border-b border-dark-700">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                    <span className={`px-3 py-1 rounded-full text-sm flex items-center gap-1 ${getCategoryBadge(selectedClause.category)}`}>
                                        {getCategoryIcon(selectedClause.category)}
                                        {selectedClause.category}
                                    </span>
                                </div>
                                <button
                                    onClick={() => setSelectedClause(null)}
                                    className="text-dark-400 hover:text-white"
                                >
                                    ✕
                                </button>
                            </div>
                        </div>

                        <div className="p-6">
                            <h3 className="text-lg font-semibold text-white mb-4">Extracted Clause</h3>
                            <div className="bg-dark-800 rounded-lg p-4 mb-6">
                                <p className="text-white whitespace-pre-wrap">{selectedClause.text}</p>
                            </div>

                            <div className="grid grid-cols-2 gap-4 mb-6 text-sm">
                                <div>
                                    <p className="text-dark-400">Document</p>
                                    <p className="text-white">{selectedClause.document_filename}</p>
                                </div>
                                <div>
                                    <p className="text-dark-400">Page</p>
                                    <p className="text-white">{selectedClause.page_number}</p>
                                </div>
                                <div>
                                    <p className="text-dark-400">Confidence</p>
                                    <p className={getConfidenceClass(selectedClause.confidence)}>
                                        {Math.round(selectedClause.confidence * 100)}%
                                    </p>
                                </div>
                                <div>
                                    <p className="text-dark-400">Status</p>
                                    <p className="text-white">{selectedClause.review_status}</p>
                                </div>
                            </div>

                            {/* Review Actions */}
                            <div className="flex items-center gap-4 pt-4 border-t border-dark-700">
                                <button
                                    onClick={() => handleReview(selectedClause.id, 'APPROVED')}
                                    disabled={reviewLoading}
                                    className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 rounded-lg text-white font-medium transition-colors"
                                >
                                    {reviewLoading ? (
                                        <RefreshCw className="w-5 h-5 animate-spin" />
                                    ) : (
                                        <ThumbsUp className="w-5 h-5" />
                                    )}
                                    Approve
                                </button>
                                <button
                                    onClick={() => handleReview(selectedClause.id, 'REJECTED')}
                                    disabled={reviewLoading}
                                    className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-red-600 hover:bg-red-500 disabled:opacity-50 rounded-lg text-white font-medium transition-colors"
                                >
                                    {reviewLoading ? (
                                        <RefreshCw className="w-5 h-5 animate-spin" />
                                    ) : (
                                        <ThumbsDown className="w-5 h-5" />
                                    )}
                                    Reject
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}
