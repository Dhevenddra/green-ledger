/**
 * Dashboard Page
 * 
 * Main overview of ESG obligations and compliance status.
 */
import React, { useEffect, useState } from 'react'
import {
    FileText,
    CheckCircle,
    AlertTriangle,
    Clock,
    TrendingUp,
    Leaf,
    Users,
    Building2,
} from 'lucide-react'
import { portfolioApi, complianceApi } from '../services/api'

interface PortfolioSummary {
    documents: { total: number; processed: number; pending: number }
    clauses: { total: number; environmental: number; social: number; governance: number }
    compliance: { compliant: number; non_compliant: number; pending: number; compliance_rate: number }
    alerts: { active: number }
}

export default function DashboardPage() {
    const [summary, setSummary] = useState<PortfolioSummary | null>(null)
    const [alerts, setAlerts] = useState<any[]>([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        loadData()
    }, [])

    const loadData = async () => {
        try {
            const [summaryData, alertsData] = await Promise.all([
                portfolioApi.summary(),
                complianceApi.alerts(),
            ])
            setSummary(summaryData)
            setAlerts(alertsData.alerts || [])
        } catch (error) {
            console.error('Failed to load dashboard data:', error)
        } finally {
            setLoading(false)
        }
    }

    if (loading) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="loading-pulse">
                    <Leaf className="w-12 h-12 text-primary-500" />
                </div>
            </div>
        )
    }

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
            value: summary?.clauses.total || 0,
            icon: TrendingUp,
            color: 'text-primary-400',
            bg: 'bg-primary-500/20',
        },
        {
            label: 'Compliant',
            value: summary?.compliance.compliant || 0,
            icon: CheckCircle,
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
            value: summary?.clauses.environmental || 0,
            icon: Leaf,
            color: 'text-green-400',
            badge: 'badge-environmental',
        },
        {
            label: 'Social',
            value: summary?.clauses.social || 0,
            icon: Users,
            color: 'text-blue-400',
            badge: 'badge-social',
        },
        {
            label: 'Governance',
            value: summary?.clauses.governance || 0,
            icon: Building2,
            color: 'text-purple-400',
            badge: 'badge-governance',
        },
    ]

    return (
        <div className="space-y-8 animate-fade-in">
            {/* Header */}
            <div>
                <h1 className="text-3xl font-bold text-white">ESG Dashboard</h1>
                <p className="text-dark-400 mt-1">
                    Track and verify sustainability obligations across your loan portfolio
                </p>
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

            {/* Compliance Rate */}
            <div className="glass rounded-xl p-6">
                <h2 className="text-xl font-semibold text-white mb-4">Compliance Overview</h2>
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
