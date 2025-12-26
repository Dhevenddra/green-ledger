/**
 * Alerts Page
 * 
 * Shows compliance alerts and deadline reminders.
 */
import React, { useEffect, useState } from 'react'
import {
    AlertTriangle,
    Clock,
    XCircle,
    Bell,
    CheckCircle,
} from 'lucide-react'
import { complianceApi } from '../services/api'

interface Alert {
    id: number
    obligation_id: number
    alert_type: string
    message: string
    due_date: string | null
    is_resolved: boolean
    created_date: string
    obligation_kpi: string | null
}

export default function AlertsPage() {
    const [alerts, setAlerts] = useState<Alert[]>([])
    const [loading, setLoading] = useState(true)
    const [showResolved, setShowResolved] = useState(false)

    useEffect(() => {
        loadAlerts()
    }, [showResolved])

    const loadAlerts = async () => {
        try {
            const data = await complianceApi.alerts(showResolved)
            setAlerts(data.alerts || [])
        } catch (error) {
            console.error('Failed to load alerts:', error)
        } finally {
            setLoading(false)
        }
    }

    const handleResolve = async (alertId: number) => {
        try {
            await complianceApi.resolveAlert(alertId)
            await loadAlerts()
        } catch (error) {
            console.error('Failed to resolve alert:', error)
        }
    }

    const getAlertIcon = (type: string) => {
        switch (type) {
            case 'breach': return <XCircle className="w-5 h-5 text-red-400" />
            case 'deadline': return <Clock className="w-5 h-5 text-amber-400" />
            case 'missing_report': return <AlertTriangle className="w-5 h-5 text-blue-400" />
            default: return <Bell className="w-5 h-5 text-dark-400" />
        }
    }

    const getAlertBadge = (type: string) => {
        switch (type) {
            case 'breach': return 'badge-non-compliant'
            case 'deadline': return 'badge-pending'
            case 'missing_report': return 'badge-missing'
            default: return ''
        }
    }

    const formatDate = (dateStr: string | null) => {
        if (!dateStr) return '-'
        return new Date(dateStr).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
        })
    }

    const activeAlerts = alerts.filter(a => !a.is_resolved)
    const breachCount = activeAlerts.filter(a => a.alert_type === 'breach').length
    const deadlineCount = activeAlerts.filter(a => a.alert_type === 'deadline').length
    const missingCount = activeAlerts.filter(a => a.alert_type === 'missing_report').length

    return (
        <div className="space-y-6 animate-fade-in">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-white">Compliance Alerts</h1>
                    <p className="text-dark-400 mt-1">
                        Monitor ESG breaches, deadlines, and missing reports
                    </p>
                </div>
                <label className="flex items-center gap-2 cursor-pointer">
                    <input
                        type="checkbox"
                        checked={showResolved}
                        onChange={(e) => setShowResolved(e.target.checked)}
                        className="w-4 h-4 rounded border-dark-600 bg-dark-800 text-primary-500 focus:ring-primary-500"
                    />
                    <span className="text-dark-400 text-sm">Show resolved</span>
                </label>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="glass rounded-xl p-4 flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-red-500/20 flex items-center justify-center">
                        <XCircle className="w-6 h-6 text-red-400" />
                    </div>
                    <div>
                        <p className="text-2xl font-bold text-white">{breachCount}</p>
                        <p className="text-dark-400 text-sm">ESG Breaches</p>
                    </div>
                </div>

                <div className="glass rounded-xl p-4 flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-amber-500/20 flex items-center justify-center">
                        <Clock className="w-6 h-6 text-amber-400" />
                    </div>
                    <div>
                        <p className="text-2xl font-bold text-white">{deadlineCount}</p>
                        <p className="text-dark-400 text-sm">Upcoming Deadlines</p>
                    </div>
                </div>

                <div className="glass rounded-xl p-4 flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-blue-500/20 flex items-center justify-center">
                        <AlertTriangle className="w-6 h-6 text-blue-400" />
                    </div>
                    <div>
                        <p className="text-2xl font-bold text-white">{missingCount}</p>
                        <p className="text-dark-400 text-sm">Missing Reports</p>
                    </div>
                </div>
            </div>

            {/* Alerts List */}
            <div className="space-y-4">
                {loading ? (
                    <div className="glass rounded-xl p-12 text-center">
                        <div className="loading-pulse inline-block">
                            <Bell className="w-8 h-8 text-primary-500" />
                        </div>
                    </div>
                ) : alerts.length === 0 ? (
                    <div className="glass rounded-xl p-12 text-center">
                        <CheckCircle className="w-12 h-12 text-emerald-400 mx-auto mb-4" />
                        <p className="text-white font-semibold">All Clear!</p>
                        <p className="text-dark-400 text-sm mt-1">No active alerts</p>
                    </div>
                ) : (
                    alerts.map((alert) => (
                        <div
                            key={alert.id}
                            className={`glass rounded-xl p-6 ${alert.is_resolved ? 'opacity-50' : ''}`}
                        >
                            <div className="flex items-start justify-between">
                                <div className="flex items-start gap-4">
                                    {getAlertIcon(alert.alert_type)}
                                    <div>
                                        <div className="flex items-center gap-2 mb-2">
                                            <span className={`px-3 py-1 rounded-full text-xs ${getAlertBadge(alert.alert_type)}`}>
                                                {alert.alert_type.replace('_', ' ')}
                                            </span>
                                            {alert.is_resolved && (
                                                <span className="badge-compliant px-3 py-1 rounded-full text-xs">
                                                    Resolved
                                                </span>
                                            )}
                                        </div>
                                        <p className="text-white">{alert.message}</p>
                                        <div className="flex items-center gap-4 mt-2 text-sm text-dark-400">
                                            {alert.due_date && (
                                                <span>Due: {formatDate(alert.due_date)}</span>
                                            )}
                                            <span>Created: {formatDate(alert.created_date)}</span>
                                            {alert.obligation_kpi && (
                                                <span>KPI: {alert.obligation_kpi}</span>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                {!alert.is_resolved && (
                                    <button
                                        onClick={() => handleResolve(alert.id)}
                                        className="px-4 py-2 bg-dark-700 hover:bg-dark-600 rounded-lg text-sm text-white transition-colors"
                                    >
                                        Mark Resolved
                                    </button>
                                )}
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    )
}
