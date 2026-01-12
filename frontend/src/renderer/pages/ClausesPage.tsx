/**
 * ESG Clauses Page - Light Theme Premium Design
 * Clean table, animated modals, pill badges
 */
import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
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
    X,
} from 'lucide-react'
import { clausesApi, complianceApi } from '../services/api'
import { useData } from '../context/DataContext'
import { cn, staggerContainer, staggerItem, modalVariants, listItemVariants } from '../utils/motion'
import { Button } from '../components/ui/Button'
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/Card'
import { Badge, getCategoryVariant, getStatusVariant } from '../components/ui/Badge'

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
}

export default function ClausesPage() {
    const { refresh: globalRefresh } = useData()
    const [clauses, setClauses] = useState<Clause[]>([])
    const [obligations, setObligations] = useState<Obligation[]>([])
    const [loading, setLoading] = useState(true)
    const [reviewLoading, setReviewLoading] = useState(false)
    const [filter, setFilter] = useState({ category: '', review_status: '' })
    const [selectedClause, setSelectedClause] = useState<Clause | null>(null)

    const [showObligationModal, setShowObligationModal] = useState(false)
    const [obligationForm, setObligationForm] = useState({ kpi: '', target_value: '', deadline: '', penalty: '' })
    const [creatingObligation, setCreatingObligation] = useState(false)

    const [showMetricModal, setShowMetricModal] = useState(false)
    const [currentObligation, setCurrentObligation] = useState<Obligation | null>(null)
    const [metricForm, setMetricForm] = useState({ reported_value: '' })
    const [uploadingMetric, setUploadingMetric] = useState(false)

    // Toast notification state
    const [toast, setToast] = useState<{ show: boolean; message: string; type: 'success' | 'error' }>(
        { show: false, message: '', type: 'success' }
    )

    const showToast = (message: string, type: 'success' | 'error' = 'success') => {
        setToast({ show: true, message, type })
        setTimeout(() => setToast({ show: false, message: '', type: 'success' }), 3000)
    }

    useEffect(() => { loadData() }, [filter])

    const loadData = async () => {
        setLoading(true)
        const startTime = Date.now()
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
            // Ensure animation runs for at least 600ms for smooth feel
            const elapsed = Date.now() - startTime
            const minDuration = 600
            if (elapsed < minDuration) {
                await new Promise(resolve => setTimeout(resolve, minDuration - elapsed))
            }
            setLoading(false)
        }
    }

    const getObligationForClause = (clauseId: number) => obligations.find(o => o.clause_id === clauseId)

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
            setShowMetricModal(true)
            await loadData()
            await globalRefresh()
        } catch (error: any) {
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
            showToast('Metric uploaded! Compliance status updated.', 'success')
        } catch (error) {
            showToast('Failed to upload metric', 'error')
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

    const getCategoryIcon = (category: string) => {
        switch (category) {
            case 'Environmental': return <Leaf className="w-4 h-4" />
            case 'Social': return <Users className="w-4 h-4" />
            case 'Governance': return <Building2 className="w-4 h-4" />
            default: return null
        }
    }

    const getConfidenceClass = (confidence: number) => {
        if (confidence >= 0.8) return 'text-accent'
        if (confidence >= 0.6) return 'text-warning'
        return 'text-danger'
    }

    return (
        <motion.div
            variants={staggerContainer}
            initial="initial"
            animate="animate"
            className="space-y-8"
        >
            {/* Header */}
            <motion.div variants={staggerItem} className="gradient-header rounded-card p-8 -mx-8 -mt-8 mb-8">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-display text-text">ESG Clauses</h1>
                        <p className="text-text-secondary mt-2">
                            Review and operationalize extracted ESG obligations
                        </p>
                    </div>
                    <div className="flex items-center gap-4">
                        <motion.button
                            onClick={loadData}
                            disabled={loading}
                            whileTap={{ scale: 0.92 }}
                            className={cn(
                                'inline-flex items-center gap-2 px-5 py-2.5 rounded-full font-medium text-sm',
                                'bg-surface border border-border text-text shadow-sm',
                                'hover:bg-background hover:border-accent/30 hover:shadow-md',
                                'active:scale-95 transition-all duration-150',
                                'disabled:opacity-50 disabled:cursor-not-allowed'
                            )}
                        >
                            <motion.span
                                animate={loading ? { rotate: 360 } : { rotate: 0 }}
                                transition={loading ? { duration: 0.8, repeat: Infinity, ease: 'linear' } : {}}
                            >
                                <RefreshCw className="w-4 h-4" />
                            </motion.span>
                            {loading ? 'Refreshing...' : 'Refresh'}
                        </motion.button>
                        <div className="text-right">
                            <p className="text-2xl font-bold text-text">{clauses.length}</p>
                            <p className="text-text-secondary text-sm">clauses extracted</p>
                        </div>
                    </div>
                </div>
            </motion.div>

            {/* Filters */}
            <motion.div variants={staggerItem}>
                <Card>
                    <CardContent className="flex items-center gap-4">
                        <select
                            value={filter.category}
                            onChange={(e) => setFilter(f => ({ ...f, category: e.target.value }))}
                            className="input w-auto"
                        >
                            <option value="">All Categories</option>
                            <option value="Environmental">Environmental</option>
                            <option value="Social">Social</option>
                            <option value="Governance">Governance</option>
                        </select>

                        <select
                            value={filter.review_status}
                            onChange={(e) => setFilter(f => ({ ...f, review_status: e.target.value }))}
                            className="input w-auto"
                        >
                            <option value="">All Status</option>
                            <option value="APPROVED">Approved</option>
                            <option value="REQUIRES_REVIEW">Needs Review</option>
                            <option value="REJECTED">Rejected</option>
                        </select>
                    </CardContent>
                </Card>
            </motion.div>

            {/* Clauses List */}
            <div className="space-y-4">
                {loading ? (
                    <Card>
                        <CardContent className="py-12 text-center">
                            <motion.div animate={{ scale: [1, 1.1, 1] }} transition={{ duration: 1.5, repeat: Infinity }}>
                                <Leaf className="w-8 h-8 text-accent mx-auto" />
                            </motion.div>
                        </CardContent>
                    </Card>
                ) : clauses.length === 0 ? (
                    <Card>
                        <CardContent className="py-12 text-center">
                            <Eye className="w-12 h-12 text-text-muted mx-auto mb-4" />
                            <p className="text-text">No ESG clauses found</p>
                            <p className="text-text-secondary text-sm mt-1">Upload documents to extract ESG obligations</p>
                        </CardContent>
                    </Card>
                ) : (
                    <AnimatePresence>
                        {clauses.map((clause) => {
                            const existingObligation = getObligationForClause(clause.id)
                            return (
                                <motion.div
                                    key={clause.id}
                                    variants={listItemVariants}
                                    initial="initial"
                                    animate="animate"
                                    whileHover={{ scale: 1.005, x: 4 }}
                                    onClick={() => setSelectedClause(clause)}
                                >
                                    <Card hoverable className="cursor-pointer">
                                        <CardContent>
                                            <div className="flex items-start justify-between gap-4">
                                                <div className="flex-1">
                                                    <div className="flex items-center gap-2 mb-3 flex-wrap">
                                                        <Badge variant={getCategoryVariant(clause.category)}>
                                                            {getCategoryIcon(clause.category)}
                                                            <span className="ml-1">{clause.category}</span>
                                                        </Badge>
                                                        <Badge variant={getStatusVariant(clause.review_status)}>
                                                            {clause.review_status.replace('_', ' ')}
                                                        </Badge>
                                                        {existingObligation && (
                                                            <Badge variant={getStatusVariant(existingObligation.compliance_status)}>
                                                                <Target className="w-3 h-3 mr-1" />
                                                                {existingObligation.compliance_status}
                                                            </Badge>
                                                        )}
                                                    </div>

                                                    <p className="text-text line-clamp-3">{clause.text}</p>

                                                    <div className="flex items-center gap-4 mt-3 text-sm text-text-muted">
                                                        <span>{clause.document_filename}</span>
                                                        <span>Page {clause.page_number}</span>
                                                        <span className={getConfidenceClass(clause.confidence)}>
                                                            {Math.round(clause.confidence * 100)}% confidence
                                                        </span>
                                                    </div>
                                                </div>

                                                {clause.review_status === 'REQUIRES_REVIEW' && (
                                                    <AlertCircle className="w-5 h-5 text-warning flex-shrink-0" />
                                                )}
                                            </div>
                                        </CardContent>
                                    </Card>
                                </motion.div>
                            )
                        })}
                    </AnimatePresence>
                )}
            </div>

            {/* Detail Modal */}
            <AnimatePresence>
                {selectedClause && !showObligationModal && !showMetricModal && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 bg-text/20 backdrop-blur-sm flex items-center justify-center z-50 p-8"
                    >
                        <motion.div
                            variants={modalVariants}
                            initial="initial"
                            animate="animate"
                            exit="exit"
                            className="bg-surface border border-border rounded-card max-w-3xl w-full max-h-[80vh] overflow-auto shadow-float"
                        >
                            <div className="p-6 border-b border-border">
                                <div className="flex items-center justify-between">
                                    <Badge variant={getCategoryVariant(selectedClause.category)}>
                                        {getCategoryIcon(selectedClause.category)}
                                        <span className="ml-1">{selectedClause.category}</span>
                                    </Badge>
                                    <button onClick={() => setSelectedClause(null)} className="p-2 rounded-lg text-text-muted hover:text-text hover:bg-background">
                                        <X className="w-5 h-5" />
                                    </button>
                                </div>
                            </div>

                            <div className="p-6">
                                <h3 className="text-h3 text-text mb-4">Extracted Clause</h3>
                                <div className="bg-background rounded-xl p-4 mb-6 border border-border">
                                    <p className="text-text whitespace-pre-wrap">{selectedClause.text}</p>
                                </div>

                                <div className="grid grid-cols-2 gap-4 mb-6 text-sm">
                                    {[
                                        { label: 'Document', value: selectedClause.document_filename },
                                        { label: 'Page', value: selectedClause.page_number },
                                        { label: 'Confidence', value: `${Math.round(selectedClause.confidence * 100)}%`, class: getConfidenceClass(selectedClause.confidence) },
                                        { label: 'Status', value: selectedClause.review_status },
                                    ].map((item) => (
                                        <div key={item.label}>
                                            <p className="text-text-muted">{item.label}</p>
                                            <p className={item.class || 'text-text'}>{item.value}</p>
                                        </div>
                                    ))}
                                </div>

                                {/* Existing Obligation */}
                                {(() => {
                                    const existingObligation = getObligationForClause(selectedClause.id)
                                    if (existingObligation) {
                                        const hasMetric = !['PENDING', 'DATA_MISSING'].includes(existingObligation.compliance_status)
                                        return (
                                            <div className="bg-accent-soft border border-accent/20 rounded-xl p-4 mb-6">
                                                <div className="flex items-center gap-2 mb-2">
                                                    <Target className="w-5 h-5 text-accent" />
                                                    <span className="font-medium text-text">Obligation Created</span>
                                                    <Badge variant="warning">🧪 Demo</Badge>
                                                </div>
                                                <p className="text-text-secondary text-sm">
                                                    KPI: {existingObligation.kpi || 'Not specified'}<br />
                                                    Target: {existingObligation.target_value || 'Not specified'}<br />
                                                    <Badge variant={getStatusVariant(existingObligation.compliance_status)} className="mt-2">
                                                        {existingObligation.compliance_status}
                                                    </Badge>
                                                    {hasMetric && <span className="ml-2 text-accent">✓ Metric uploaded</span>}
                                                </p>
                                            </div>
                                        )
                                    }
                                    return null
                                })()}

                                {/* Actions */}
                                <div className="flex items-center gap-4 pt-4 border-t border-border">
                                    {selectedClause.review_status === 'APPROVED' ? (
                                        (() => {
                                            const existingObligation = getObligationForClause(selectedClause.id)
                                            if (existingObligation) {
                                                const hasMetric = !['PENDING', 'DATA_MISSING'].includes(existingObligation.compliance_status)
                                                if (hasMetric) {
                                                    return (
                                                        <div className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-accent-soft border border-accent/30 rounded-full text-accent font-medium">
                                                            <Check className="w-5 h-5" />
                                                            Workflow Complete
                                                        </div>
                                                    )
                                                }
                                                return (
                                                    <Button onClick={() => { setCurrentObligation(existingObligation); setShowMetricModal(true) }} variant="primary" className="flex-1">
                                                        <Upload className="w-5 h-5" />
                                                        Upload Metric 🧪
                                                    </Button>
                                                )
                                            }
                                            return (
                                                <Button onClick={() => setShowObligationModal(true)} variant="primary" className="flex-1">
                                                    <Target className="w-5 h-5" />
                                                    Create Obligation 🧪
                                                </Button>
                                            )
                                        })()
                                    ) : (
                                        <>
                                            <Button onClick={() => handleReview(selectedClause.id, 'APPROVED')} disabled={reviewLoading} variant="primary" className="flex-1">
                                                {reviewLoading ? <RefreshCw className="w-5 h-5 animate-spin" /> : <ThumbsUp className="w-5 h-5" />}
                                                Approve
                                            </Button>
                                            <Button onClick={() => handleReview(selectedClause.id, 'REJECTED')} disabled={reviewLoading} variant="danger" className="flex-1">
                                                {reviewLoading ? <RefreshCw className="w-5 h-5 animate-spin" /> : <ThumbsDown className="w-5 h-5" />}
                                                Reject
                                            </Button>
                                        </>
                                    )}
                                </div>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Create Obligation Modal */}
            <AnimatePresence>
                {showObligationModal && selectedClause && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-text/20 backdrop-blur-sm flex items-center justify-center z-50 p-8">
                        <motion.div variants={modalVariants} initial="initial" animate="animate" exit="exit" className="bg-surface border border-border rounded-card max-w-lg w-full shadow-float">
                            <div className="p-6 border-b border-border">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-2">
                                        <Target className="w-5 h-5 text-accent" />
                                        <h2 className="text-h3 text-text">Create Obligation</h2>
                                        <Badge variant="warning">🧪 Demo</Badge>
                                    </div>
                                    <button onClick={() => setShowObligationModal(false)} className="p-2 rounded-lg text-text-muted hover:text-text hover:bg-background">
                                        <X className="w-5 h-5" />
                                    </button>
                                </div>
                            </div>

                            <div className="p-6 space-y-4">
                                <p className="text-text-secondary text-sm">
                                    Operationalize this ESG clause by defining a trackable obligation.
                                    <br /><span className="text-warning text-xs">(Demo: human-triggered workflow)</span>
                                </p>

                                {[
                                    { label: 'KPI Name', key: 'kpi', placeholder: `${selectedClause.category} Target` },
                                    { label: 'Target Value', key: 'target_value', placeholder: 'e.g., 30% reduction' },
                                    { label: 'Deadline (optional)', key: 'deadline', type: 'date' },
                                    { label: 'Penalty (optional)', key: 'penalty', placeholder: 'e.g., +10 bps margin' },
                                ].map((field) => (
                                    <div key={field.key}>
                                        <label className="block text-text-secondary text-sm mb-1">{field.label}</label>
                                        <input
                                            type={field.type || 'text'}
                                            value={obligationForm[field.key as keyof typeof obligationForm]}
                                            onChange={(e) => setObligationForm(f => ({ ...f, [field.key]: e.target.value }))}
                                            placeholder={field.placeholder}
                                            className="input"
                                        />
                                    </div>
                                ))}

                                <Button onClick={handleCreateObligation} disabled={creatingObligation} variant="primary" className="w-full mt-4">
                                    {creatingObligation ? <RefreshCw className="w-5 h-5 animate-spin" /> : <Plus className="w-5 h-5" />}
                                    Create Obligation
                                </Button>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Metric Upload Modal */}
            <AnimatePresence>
                {showMetricModal && currentObligation && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-text/20 backdrop-blur-sm flex items-center justify-center z-50 p-8">
                        <motion.div variants={modalVariants} initial="initial" animate="animate" exit="exit" className="bg-surface border border-border rounded-card max-w-lg w-full shadow-float">
                            <div className="p-6 border-b border-border">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-2">
                                        <Upload className="w-5 h-5 text-accent" />
                                        <h2 className="text-h3 text-text">Upload Metric</h2>
                                        <Badge variant="warning">🧪 Demo</Badge>
                                    </div>
                                    <button onClick={skipMetricUpload} className="p-2 rounded-lg text-text-muted hover:text-text hover:bg-background">
                                        <X className="w-5 h-5" />
                                    </button>
                                </div>
                            </div>

                            <div className="p-6 space-y-4">
                                <div className="bg-accent-soft border border-accent/20 rounded-xl p-4">
                                    <p className="text-accent font-medium">{currentObligation.kpi}</p>
                                    <p className="text-text-secondary text-sm mt-1">Target: {currentObligation.target_value || 'Not specified'}</p>
                                </div>

                                <p className="text-text-secondary text-sm">
                                    Enter the current reported value. Compliance will be calculated automatically.
                                    <br /><span className="text-warning text-xs">(Demo: one-time upload)</span>
                                </p>

                                <div>
                                    <label className="block text-text-secondary text-sm mb-1">Reported Value</label>
                                    <input
                                        type="text"
                                        value={metricForm.reported_value}
                                        onChange={(e) => setMetricForm(f => ({ ...f, reported_value: e.target.value }))}
                                        placeholder="e.g., 25%"
                                        className="input"
                                    />
                                </div>

                                <div className="flex gap-3">
                                    <Button onClick={skipMetricUpload} variant="secondary" className="flex-1">Skip</Button>
                                    <Button onClick={handleUploadMetric} disabled={uploadingMetric || !metricForm.reported_value} variant="primary" className="flex-1">
                                        {uploadingMetric ? <RefreshCw className="w-5 h-5 animate-spin" /> : <Check className="w-5 h-5" />}
                                        Upload & Calculate
                                    </Button>
                                </div>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Toast Notification */}
            <AnimatePresence>
                {toast.show && (
                    <motion.div
                        initial={{ opacity: 0, y: 50, scale: 0.9 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 20, scale: 0.9 }}
                        className="fixed bottom-8 right-8 z-50"
                    >
                        <div className={cn(
                            'flex items-center gap-3 px-5 py-4 rounded-xl shadow-float border',
                            toast.type === 'success'
                                ? 'bg-accent-soft border-accent/30 text-accent'
                                : 'bg-danger-soft border-danger/30 text-danger'
                        )}>
                            {toast.type === 'success' ? (
                                <Check className="w-5 h-5" />
                            ) : (
                                <AlertCircle className="w-5 h-5" />
                            )}
                            <span className="font-medium">{toast.message}</span>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </motion.div>
    )
}
