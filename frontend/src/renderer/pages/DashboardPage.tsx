/**
 * Dashboard Page
 * 
 * Main overview of ESG obligations and compliance status.
 * Uses global DataContext for real-time sync with other pages.
 */
import React, { useState } from 'react'
import {
    FileText,
    CheckCircle,
    AlertTriangle,
    TrendingUp,
    Leaf,
    Users,
    Building2,
    RefreshCw,
    ThumbsUp,
    ThumbsDown,
    Clock,
    Trash2,
} from 'lucide-react'
import { useData } from '../context/DataContext'
import { documentsApi } from '../services/api'

export default function DashboardPage() {
    const {
        portfolioSummary: summary,
        alerts,
        clauseStats,
        loading,
        lastRefresh,
        refresh,
    } = useData()

    const [resetting, setResetting] = useState(false)

    const handleReset = async () => {
        if (!confirm('⚠️ This will DELETE ALL DATA:\n\n• All documents\n• All ESG clauses\n• All obligations\n• All metrics\n• All alerts\n\nThis cannot be undone. Continue?')) {
            return
        }

        setResetting(true)
        try {
            await documentsApi.resetAll()
            alert('✅ All data has been reset!')
            await refresh()
        } catch (error) {
            console.error('Reset failed:', error)
            alert('Reset failed. Check console for details.')
        } finally {
            setResetting(false)
        }
    }

    // Get clause review status counts
    const reviewStatus = clauseStats?.by_review_status || {}
    const approvedCount = reviewStatus['APPROVED'] || 0
    const rejectedCount = reviewStatus['REJECTED'] || 0
    const pendingReviewCount = reviewStatus['REQUIRES_REVIEW'] || 0
    const totalClauses = clauseStats?.total || summary?.clauses.total || 0

    // Calculate review progress percentage
    const reviewedCount = approvedCount + rejectedCount
    const reviewProgress = totalClauses > 0 ? Math.round((reviewedCount / totalClauses) * 100) : 0

    const stats = [
        {
            label: 'Total Documents',
            value: summary?.documents.total || 0,
            icon: FileText,
            color: 'text-blue-400',
            bg: 'bg-blue-500/20',
        },
        {
            label: 'ESG Clauses',
            value: totalClauses,
            icon: TrendingUp,
            color: 'text-primary-400',
            bg: 'bg-primary-500/20',
        },
        {
            label: 'Approved',
            value: approvedCount,
            icon: ThumbsUp,
            color: 'text-emerald-400',
            bg: 'bg-emerald-500/20',
        },
        {
            label: 'Active Alerts',
            value: summary?.alerts.active || 0,
            icon: AlertTriangle,
            color: 'text-amber-400',
            bg: 'bg-amber-500/20',
        },
    ]

    const categoryStats = [
        {
            label: 'Environmental',
            value: clauseStats?.by_category?.['Environmental'] || summary?.clauses.environmental || 0,
            icon: Leaf,
            color: 'text-green-400',
            badge: 'badge-environmental',
        },
        {
            label: 'Social',
            value: clauseStats?.by_category?.['Social'] || summary?.clauses.social || 0,
            icon: Users,
            color: 'text-blue-400',
            badge: 'badge-social',
        },
        {
            label: 'Governance',
            value: clauseStats?.by_category?.['Governance'] || summary?.clauses.governance || 0,
            icon: Building2,
            color: 'text-purple-400',
            badge: 'badge-governance',
        },
    ]

    return (
        <div className="space-y-8 animate-fade-in">
            {/* Header with Refresh */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-white">ESG Dashboard</h1>
                    <p className="text-dark-400 mt-1">
                        Track and verify sustainability obligations across your loan portfolio
                    </p>
                </div>
                <div className="flex items-center gap-4">
                    {lastRefresh && (
                        <span className="text-dark-500 text-sm">
                            Last updated: {lastRefresh.toLocaleTimeString()}
                        </span>
                    )}
                    <button
                        onClick={refresh}
                        disabled={loading}
                        className="flex items-center gap-2 px-4 py-2 bg-dark-800 hover:bg-dark-700 disabled:opacity-50 rounded-lg text-white transition-colors"
                    >
                        <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                        Refresh
                    </button>
                    <button
                        onClick={handleReset}
                        disabled={resetting}
                        className="flex items-center gap-2 px-4 py-2 bg-red-900/50 hover:bg-red-800/50 disabled:opacity-50 rounded-lg text-red-300 transition-colors"
                    >
                        <Trash2 className={`w-4 h-4 ${resetting ? 'animate-spin' : ''}`} />
                        Reset All
                    </button>
                </div>
            </div>

            {/* Main Stats */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {stats.map((stat) => {
                    const Icon = stat.icon
                    return (
                        <div
                            key={stat.label}
                            className="glass rounded-xl p-6 card-hover"
                        >
                            <div className="flex items-center justify-between mb-4">
                                <div className={`w-12 h-12 rounded-xl ${stat.bg} flex items-center justify-center`}>
                                    <Icon className={`w-6 h-6 ${stat.color}`} />
                                </div>
                            </div>
                            <p className="text-3xl font-bold text-white">{stat.value}</p>
                            <p className="text-dark-400 text-sm mt-1">{stat.label}</p>
                        </div>
                    )
                })}
            </div>

            {/* Clause Review Status - THE FIX: Shows APPROVED, REJECTED, REQUIRES_REVIEW */}
            <div className="glass rounded-xl p-6">
                <h2 className="text-xl font-semibold text-white mb-4">Clause Review Status</h2>
                <div className="flex items-center gap-8">
                    <div className="relative w-32 h-32">
                        <svg className="w-full h-full transform -rotate-90">
                            <circle
                                cx="64"
                                cy="64"
                                r="56"
                                stroke="currentColor"
                                strokeWidth="12"
                                fill="none"
                                className="text-dark-700"
                            />
                            <circle
                                cx="64"
                                cy="64"
                                r="56"
                                stroke="currentColor"
                                strokeWidth="12"
                                fill="none"
                                strokeDasharray={`${reviewProgress * 3.52} 352`}
                                className="text-primary-500"
                            />
                        </svg>
                        <div className="absolute inset-0 flex items-center justify-center">
                            <span className="text-2xl font-bold text-white">
                                {reviewProgress}%
                            </span>
                        </div>
                    </div>
                    <div className="flex-1">
                        <p className="text-sm text-dark-400 mb-4">
                            {reviewedCount} of {totalClauses} clauses reviewed
                        </p>
                        <div className="space-y-3">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    <ThumbsUp className="w-4 h-4 text-emerald-400" />
                                    <span className="text-dark-300">Approved</span>
                                </div>
                                <span className="text-xl font-bold text-emerald-400">{approvedCount}</span>
                            </div>
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    <ThumbsDown className="w-4 h-4 text-red-400" />
                                    <span className="text-dark-300">Rejected</span>
                                </div>
                                <span className="text-xl font-bold text-red-400">{rejectedCount}</span>
                            </div>
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    <Clock className="w-4 h-4 text-amber-400" />
                                    <span className="text-dark-300">Pending Review</span>
                                </div>
                                <span className="text-xl font-bold text-amber-400">{pendingReviewCount}</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* ESG Categories */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {categoryStats.map((cat) => {
                    const Icon = cat.icon
                    return (
                        <div key={cat.label} className="glass rounded-xl p-6">
                            <div className="flex items-center gap-3 mb-4">
                                <Icon className={`w-6 h-6 ${cat.color}`} />
                                <span className={`px-3 py-1 rounded-full text-sm ${cat.badge}`}>
                                    {cat.label}
                                </span>
                            </div>
                            <p className="text-4xl font-bold text-white">{cat.value}</p>
                            <p className="text-dark-400 text-sm mt-1">clauses extracted</p>
                        </div>
                    )
                })}
            </div>

            {/* Compliance Overview - For Obligations (separate from clause review) */}
            {(summary?.compliance.compliant > 0 || summary?.compliance.non_compliant > 0 || summary?.compliance.pending > 0) && (
                <div className="glass rounded-xl p-6">
                    <h2 className="text-xl font-semibold text-white mb-4">Obligation Compliance</h2>
                    <div className="flex items-center gap-8">
                        <div className="relative w-32 h-32">
                            <svg className="w-full h-full transform -rotate-90">
                                <circle
                                    cx="64"
                                    cy="64"
                                    r="56"
                                    stroke="currentColor"
                                    strokeWidth="12"
                                    fill="none"
                                    className="text-dark-700"
                                />
                                <circle
                                    cx="64"
                                    cy="64"
                                    r="56"
                                    stroke="currentColor"
                                    strokeWidth="12"
                                    fill="none"
                                    strokeDasharray={`${(summary?.compliance.compliance_rate || 0) * 3.52} 352`}
                                    className="text-primary-500"
                                />
                            </svg>
                            <div className="absolute inset-0 flex items-center justify-center">
                                <span className="text-2xl font-bold text-white">
                                    {summary?.compliance.compliance_rate || 0}%
                                </span>
                            </div>
                        </div>
                        <div className="space-y-3">
                            <div className="flex items-center gap-3">
                                <div className="w-3 h-3 rounded-full bg-emerald-500" />
                                <span className="text-dark-300">Compliant: {summary?.compliance.compliant || 0}</span>
                            </div>
                            <div className="flex items-center gap-3">
                                <div className="w-3 h-3 rounded-full bg-red-500" />
                                <span className="text-dark-300">Non-Compliant: {summary?.compliance.non_compliant || 0}</span>
                            </div>
                            <div className="flex items-center gap-3">
                                <div className="w-3 h-3 rounded-full bg-amber-500" />
                                <span className="text-dark-300">Pending: {summary?.compliance.pending || 0}</span>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Recent Alerts */}
            {alerts.length > 0 && (
                <div className="glass rounded-xl p-6">
                    <h2 className="text-xl font-semibold text-white mb-4">Recent Alerts</h2>
                    <div className="space-y-3">
                        {alerts.slice(0, 5).map((alert: any) => (
                            <div
                                key={alert.id}
                                className="flex items-center justify-between p-4 bg-dark-800/50 rounded-lg"
                            >
                                <div className="flex items-center gap-3">
                                    <AlertTriangle className={`w-5 h-5 ${alert.alert_type === 'breach' ? 'text-red-400' :
                                        alert.alert_type === 'deadline' ? 'text-amber-400' :
                                            'text-blue-400'
                                        }`} />
                                    <div>
                                        <p className="text-white">{alert.message}</p>
                                        <p className="text-dark-400 text-sm">
                                            {alert.due_date ? `Due: ${new Date(alert.due_date).toLocaleDateString()}` : ''}
                                        </p>
                                    </div>
                                </div>
                                <span className={`px-3 py-1 rounded-full text-xs ${alert.alert_type === 'breach' ? 'badge-non-compliant' :
                                    alert.alert_type === 'deadline' ? 'badge-pending' :
                                        'badge-missing'
                                    }`}>
                                    {alert.alert_type}
                                </span>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    )
}
