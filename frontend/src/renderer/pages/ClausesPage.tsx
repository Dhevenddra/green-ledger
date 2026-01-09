/**
 * ESG Clauses Page
 * 
 * Lists all extracted ESG clauses with filtering, review, and obligation creation.
 * Implements the human-in-the-loop workflow:
 * Clause → Review → Create Obligation → Upload Metric
 */
import React, { useEffect, useState } from 'react'
import {
    Leaf,
    Users,
    Building2,
    AlertCircle,
    Eye,
    ThumbsUp,
    ThumbsDown,
    RefreshCw,
    Target,
    Plus,
    Check,
    Upload,
} from 'lucide-react'
import { clausesApi, complianceApi } from '../services/api'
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

interface Obligation {
    id: number
    clause_id: number
    kpi: string
    target_value: string
    compliance_status: string
    has_metric?: boolean  // Track if metric already uploaded
}

export default function ClausesPage() {
    const { refresh: globalRefresh } = useData()
    const [clauses, setClauses] = useState<Clause[]>([])
    const [obligations, setObligations] = useState<Obligation[]>([])
    const [loading, setLoading] = useState(true)
    const [reviewLoading, setReviewLoading] = useState(false)
    const [filter, setFilter] = useState({
        category: '',
        review_status: '',
    })
    const [selectedClause, setSelectedClause] = useState<Clause | null>(null)

    // Obligation creation state
    const [showObligationModal, setShowObligationModal] = useState(false)
    const [obligationForm, setObligationForm] = useState({
        kpi: '',
        target_value: '',
        deadline: '',
        penalty: '',
    })
    const [creatingObligation, setCreatingObligation] = useState(false)

    // Metric upload state
    const [showMetricModal, setShowMetricModal] = useState(false)
    const [currentObligation, setCurrentObligation] = useState<Obligation | null>(null)
    const [metricForm, setMetricForm] = useState({
        reported_value: '',
    })
    const [uploadingMetric, setUploadingMetric] = useState(false)

    useEffect(() => {
        loadData()
    }, [filter])

    const loadData = async () => {
        try {
            const [clauseData, obligationData] = await Promise.all([
                clausesApi.list({
                    category: filter.category || undefined,
                    review_status: filter.review_status || undefined,
                }),
                complianceApi.obligations()
            ])
            setClauses(clauseData.clauses || [])
            setObligations(obligationData.obligations || [])
        } catch (error) {
            console.error('Failed to load data:', error)
        } finally {
            setLoading(false)
        }
    }

    // Check if clause has an existing obligation
    const getObligationForClause = (clauseId: number): Obligation | undefined => {
        return obligations.find(o => o.clause_id === clauseId)
    }

    const handleReview = async (clauseId: number, status: string) => {
        setReviewLoading(true)
        try {
            await clausesApi.review(clauseId, status)
            await loadData()
            setSelectedClause(null)
            await globalRefresh()
        } catch (error) {
            console.error('Failed to review clause:', error)
        } finally {
            setReviewLoading(false)
        }
    }

    const handleCreateObligation = async () => {
        if (!selectedClause) return
        setCreatingObligation(true)

        try {
            const result = await complianceApi.createObligation({
                clause_id: selectedClause.id,
                kpi: obligationForm.kpi || `${selectedClause.category} Target`,
                target_value: obligationForm.target_value || undefined,
                deadline: obligationForm.deadline || undefined,
                penalty: obligationForm.penalty || undefined,
            })
            setShowObligationModal(false)
            setCurrentObligation(result)
            setShowMetricModal(true) // Show optional metric upload
            await loadData()
            await globalRefresh()
        } catch (error: any) {
            console.error('Failed to create obligation:', error)
            alert(error.response?.data?.detail || 'Failed to create obligation')
        } finally {
            setCreatingObligation(false)
        }
    }

    const handleUploadMetric = async () => {
        if (!currentObligation) return
        setUploadingMetric(true)

        try {
            await complianceApi.uploadMetric({
                obligation_id: currentObligation.id,
                metric_name: currentObligation.kpi || 'ESG Metric',
                reported_value: metricForm.reported_value,
                report_date: new Date().toISOString(),
            })
            setShowMetricModal(false)
            setSelectedClause(null)
            setCurrentObligation(null)
            setObligationForm({ kpi: '', target_value: '', deadline: '', penalty: '' })
            setMetricForm({ reported_value: '' })
            await loadData()
            await globalRefresh()
            alert('Metric uploaded! Compliance status updated.')
        } catch (error) {
            console.error('Failed to upload metric:', error)
            alert('Failed to upload metric')
        } finally {
            setUploadingMetric(false)
        }
    }

    const skipMetricUpload = () => {
        setShowMetricModal(false)
        setSelectedClause(null)
        setCurrentObligation(null)
        setObligationForm({ kpi: '', target_value: '', deadline: '', penalty: '' })
        setMetricForm({ reported_value: '' })
    }

    const openMetricUploadForExisting = (obligation: Obligation) => {
        setCurrentObligation(obligation)
        setShowMetricModal(true)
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

    const getComplianceBadge = (status: string) => {
        switch (status) {
            case 'COMPLIANT': return 'badge-compliant'
            case 'NON_COMPLIANT': return 'badge-non-compliant'
            default: return 'badge-pending'
        }
    }

    return (
        <div className="space-y-6 animate-fade-in">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-white">ESG Clauses</h1>
                    <p className="text-dark-400 mt-1">
                        Review and operationalize extracted ESG obligations
                    </p>
                </div>
                <div className="flex items-center gap-4">
                    <button
                        onClick={loadData}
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
                    clauses.map((clause) => {
                        const existingObligation = getObligationForClause(clause.id)
                        return (
                            <div
                                key={clause.id}
                                className="glass rounded-xl p-6 card-hover cursor-pointer"
                                onClick={() => setSelectedClause(clause)}
                            >
                                <div className="flex items-start justify-between gap-4">
                                    <div className="flex-1">
                                        {/* Category & Status */}
                                        <div className="flex items-center gap-2 mb-3 flex-wrap">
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
                                            {existingObligation && (
                                                <span className={`px-3 py-1 rounded-full text-xs flex items-center gap-1 ${getComplianceBadge(existingObligation.compliance_status)}`}>
                                                    <Target className="w-3 h-3" />
                                                    {existingObligation.compliance_status}
                                                </span>
                                            )}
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
                        )
                    })
                )}
            </div>

            {/* Detail Modal */}
            {selectedClause && !showObligationModal && !showMetricModal && (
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

                            {/* Show existing obligation info if present - with demo badge */}
                            {(() => {
                                const existingObligation = getObligationForClause(selectedClause.id)
                                if (existingObligation) {
                                    const hasMetric = existingObligation.compliance_status !== 'PENDING' && existingObligation.compliance_status !== 'DATA_MISSING'
                                    return (
                                        <div className="bg-primary-500/10 border border-primary-500/30 rounded-lg p-4 mb-6">
                                            <div className="flex items-center justify-between mb-2">
                                                <div className="flex items-center gap-2">
                                                    <Target className="w-5 h-5 text-primary-400" />
                                                    <span className="font-medium text-white">Obligation Created</span>
                                                </div>
                                                <span className="text-xs bg-amber-500/20 text-amber-300 px-2 py-1 rounded">
                                                    🧪 Demo Feature
                                                </span>
                                            </div>
                                            <p className="text-dark-300 text-sm">
                                                KPI: {existingObligation.kpi || 'Not specified'}<br />
                                                Target: {existingObligation.target_value || 'Not specified'}<br />
                                                Status: <span className={`${getComplianceBadge(existingObligation.compliance_status)} px-2 py-0.5 rounded text-xs`}>
                                                    {existingObligation.compliance_status}
                                                </span>
                                                {hasMetric && <span className="ml-2 text-emerald-400">✓ Metric uploaded</span>}
                                            </p>
                                        </div>
                                    )
                                }
                                return null
                            })()}

                            {/* Actions based on status */}
                            <div className="flex items-center gap-4 pt-4 border-t border-dark-700">
                                {selectedClause.review_status === 'APPROVED' ? (
                                    // Check if obligation exists
                                    (() => {
                                        const existingObligation = getObligationForClause(selectedClause.id)
                                        if (existingObligation) {
                                            // Check if already has a metric (not PENDING or DATA_MISSING)
                                            const hasMetric = existingObligation.compliance_status !== 'PENDING' && existingObligation.compliance_status !== 'DATA_MISSING'
                                            if (hasMetric) {
                                                // Already complete
                                                return (
                                                    <div className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-emerald-500/20 rounded-lg text-emerald-400 font-medium">
                                                        <Check className="w-5 h-5" />
                                                        Workflow Complete
                                                    </div>
                                                )
                                            }
                                            // Show "Upload Metric" for existing obligations without metric
                                            return (
                                                <button
                                                    onClick={() => openMetricUploadForExisting(existingObligation)}
                                                    className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-emerald-600 hover:bg-emerald-500 rounded-lg text-white font-medium transition-colors"
                                                >
                                                    <Upload className="w-5 h-5" />
                                                    Upload Metric 🧪
                                                </button>
                                            )
                                        }
                                        // Show "Create Obligation" for clauses without obligations
                                        return (
                                            <button
                                                onClick={() => setShowObligationModal(true)}
                                                className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-primary-600 hover:bg-primary-500 rounded-lg text-white font-medium transition-colors"
                                            >
                                                <Target className="w-5 h-5" />
                                                Create Obligation 🧪
                                            </button>
                                        )
                                    })()
                                ) : (
                                    // Show review actions for unapproved clauses
                                    <>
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
                                    </>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Create Obligation Modal */}
            {showObligationModal && selectedClause && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-8">
                    <div className="glass rounded-2xl max-w-lg w-full">
                        <div className="p-6 border-b border-dark-700">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                    <Target className="w-5 h-5 text-primary-400" />
                                    <h2 className="text-xl font-semibold text-white">Create Obligation</h2>
                                    <span className="text-xs bg-amber-500/20 text-amber-300 px-2 py-1 rounded ml-2">
                                        🧪 Demo
                                    </span>
                                </div>
                                <button
                                    onClick={() => setShowObligationModal(false)}
                                    className="text-dark-400 hover:text-white"
                                >
                                    ✕
                                </button>
                            </div>
                        </div>

                        <div className="p-6 space-y-4">
                            <p className="text-dark-400 text-sm">
                                Operationalize this ESG clause by defining a trackable obligation.
                                <br />
                                <span className="text-amber-400 text-xs">(This demonstrates the human-triggered workflow)</span>
                            </p>

                            <div>
                                <label className="block text-dark-300 text-sm mb-1">KPI Name</label>
                                <input
                                    type="text"
                                    value={obligationForm.kpi}
                                    onChange={(e) => setObligationForm(f => ({ ...f, kpi: e.target.value }))}
                                    placeholder={`${selectedClause.category} Target`}
                                    className="w-full px-4 py-2 bg-dark-800 border border-dark-600 rounded-lg text-white focus:outline-none focus:border-primary-500"
                                />
                            </div>

                            <div>
                                <label className="block text-dark-300 text-sm mb-1">Target Value</label>
                                <input
                                    type="text"
                                    value={obligationForm.target_value}
                                    onChange={(e) => setObligationForm(f => ({ ...f, target_value: e.target.value }))}
                                    placeholder="e.g., 30% reduction"
                                    className="w-full px-4 py-2 bg-dark-800 border border-dark-600 rounded-lg text-white focus:outline-none focus:border-primary-500"
                                />
                            </div>

                            <div>
                                <label className="block text-dark-300 text-sm mb-1">Deadline (optional)</label>
                                <input
                                    type="date"
                                    value={obligationForm.deadline}
                                    onChange={(e) => setObligationForm(f => ({ ...f, deadline: e.target.value }))}
                                    className="w-full px-4 py-2 bg-dark-800 border border-dark-600 rounded-lg text-white focus:outline-none focus:border-primary-500"
                                />
                            </div>

                            <div>
                                <label className="block text-dark-300 text-sm mb-1">Penalty (optional)</label>
                                <input
                                    type="text"
                                    value={obligationForm.penalty}
                                    onChange={(e) => setObligationForm(f => ({ ...f, penalty: e.target.value }))}
                                    placeholder="e.g., +10 bps margin"
                                    className="w-full px-4 py-2 bg-dark-800 border border-dark-600 rounded-lg text-white focus:outline-none focus:border-primary-500"
                                />
                            </div>

                            <button
                                onClick={handleCreateObligation}
                                disabled={creatingObligation}
                                className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-primary-600 hover:bg-primary-500 disabled:opacity-50 rounded-lg text-white font-medium transition-colors mt-4"
                            >
                                {creatingObligation ? (
                                    <RefreshCw className="w-5 h-5 animate-spin" />
                                ) : (
                                    <Plus className="w-5 h-5" />
                                )}
                                Create Obligation
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Metric Upload Modal */}
            {showMetricModal && currentObligation && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-8">
                    <div className="glass rounded-2xl max-w-lg w-full">
                        <div className="p-6 border-b border-dark-700">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                    <Upload className="w-5 h-5 text-emerald-400" />
                                    <h2 className="text-xl font-semibold text-white">Upload Metric</h2>
                                    <span className="text-xs bg-amber-500/20 text-amber-300 px-2 py-1 rounded ml-2">
                                        🧪 Demo
                                    </span>
                                </div>
                                <button
                                    onClick={skipMetricUpload}
                                    className="text-dark-400 hover:text-white"
                                >
                                    ✕
                                </button>
                            </div>
                        </div>

                        <div className="p-6 space-y-4">
                            <div className="bg-primary-500/10 border border-primary-500/30 rounded-lg p-4">
                                <p className="text-primary-400 font-medium">{currentObligation.kpi}</p>
                                <p className="text-dark-400 text-sm mt-1">
                                    Target: {currentObligation.target_value || 'Not specified'}
                                </p>
                            </div>

                            <p className="text-dark-400 text-sm">
                                Enter the current reported value. Compliance will be calculated automatically.
                                <br />
                                <span className="text-amber-400 text-xs">(One-time upload to demonstrate compliance calculation)</span>
                            </p>

                            <div>
                                <label className="block text-dark-300 text-sm mb-1">Reported Value</label>
                                <input
                                    type="text"
                                    value={metricForm.reported_value}
                                    onChange={(e) => setMetricForm(f => ({ ...f, reported_value: e.target.value }))}
                                    placeholder="e.g., 25%"
                                    className="w-full px-4 py-2 bg-dark-800 border border-dark-600 rounded-lg text-white focus:outline-none focus:border-primary-500"
                                />
                            </div>

                            <div className="flex gap-3">
                                <button
                                    onClick={skipMetricUpload}
                                    className="flex-1 px-4 py-3 bg-dark-700 hover:bg-dark-600 rounded-lg text-white font-medium transition-colors"
                                >
                                    Skip
                                </button>
                                <button
                                    onClick={handleUploadMetric}
                                    disabled={uploadingMetric || !metricForm.reported_value}
                                    className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 rounded-lg text-white font-medium transition-colors"
                                >
                                    {uploadingMetric ? (
                                        <RefreshCw className="w-5 h-5 animate-spin" />
                                    ) : (
                                        <Check className="w-5 h-5" />
                                    )}
                                    Upload & Calculate
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}
