/**
 * Alerts Page - Animated Alert Cards
 * Light theme with danger/warning theming
 */
import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
    AlertTriangle,
    Clock,
    XCircle,
    Bell,
    CheckCircle,
} from 'lucide-react'
import { complianceApi } from '../services/api'
import { cn, staggerContainer, staggerItem, listItemVariants } from '../utils/motion'
import { Button } from '../components/ui/Button'
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/Card'
import { Badge } from '../components/ui/Badge'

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
            case 'breach': return <XCircle className="w-5 h-5 text-danger" />
            case 'deadline': return <Clock className="w-5 h-5 text-warning" />
            case 'missing_report': return <AlertTriangle className="w-5 h-5 text-info" />
            default: return <Bell className="w-5 h-5 text-text-muted" />
        }
    }

    const getAlertTheme = (type: string) => {
        switch (type) {
            case 'breach': return 'border-l-danger'
            case 'deadline': return 'border-l-warning'
            case 'missing_report': return 'border-l-info'
            default: return 'border-l-border'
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
                        <h1 className="text-display text-text">Compliance Alerts</h1>
                        <p className="text-text-secondary mt-2">
                            Monitor ESG breaches, deadlines, and missing reports
                        </p>
                    </div>
                    <label className="flex items-center gap-2 cursor-pointer">
                        <input
                            type="checkbox"
                            checked={showResolved}
                            onChange={(e) => setShowResolved(e.target.checked)}
                            className="w-4 h-4 rounded border-border bg-surface text-accent focus:ring-accent"
                        />
                        <span className="text-text-secondary text-sm">Show resolved</span>
                    </label>
                </div>
            </motion.div>

            {/* Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {[
                    { label: 'ESG Breaches', value: breachCount, icon: XCircle, color: 'danger' },
                    { label: 'Upcoming Deadlines', value: deadlineCount, icon: Clock, color: 'warning' },
                    { label: 'Missing Reports', value: missingCount, icon: AlertTriangle, color: 'info' },
                ].map((stat, i) => (
                    <motion.div key={stat.label} variants={staggerItem}>
                        <Card hoverable>
                            <CardContent className="flex items-center gap-4">
                                <div className={cn(
                                    'w-12 h-12 rounded-xl flex items-center justify-center',
                                    stat.color === 'danger' && 'bg-danger-soft',
                                    stat.color === 'warning' && 'bg-warning-soft',
                                    stat.color === 'info' && 'bg-info-soft',
                                )}>
                                    <stat.icon className={cn(
                                        'w-6 h-6',
                                        stat.color === 'danger' && 'text-danger',
                                        stat.color === 'warning' && 'text-warning',
                                        stat.color === 'info' && 'text-info',
                                    )} />
                                </div>
                                <div>
                                    <p className="text-3xl font-bold text-text">{stat.value}</p>
                                    <p className="text-sm text-text-secondary">{stat.label}</p>
                                </div>
                            </CardContent>
                        </Card>
                    </motion.div>
                ))}
            </div>

            {/* Alerts List */}
            <div className="space-y-4">
                {loading ? (
                    <Card>
                        <CardContent className="py-12 text-center">
                            <motion.div
                                animate={{ scale: [1, 1.1, 1] }}
                                transition={{ duration: 1.5, repeat: Infinity }}
                            >
                                <Bell className="w-8 h-8 text-accent mx-auto" />
                            </motion.div>
                        </CardContent>
                    </Card>
                ) : alerts.length === 0 ? (
                    <Card>
                        <CardContent className="py-12 text-center">
                            <CheckCircle className="w-12 h-12 text-accent mx-auto mb-4" />
                            <p className="text-text font-semibold">All Clear!</p>
                            <p className="text-text-secondary text-sm mt-1">No active alerts</p>
                        </CardContent>
                    </Card>
                ) : (
                    <AnimatePresence>
                        {alerts.map((alert) => (
                            <motion.div
                                key={alert.id}
                                variants={listItemVariants}
                                initial="initial"
                                animate="animate"
                                exit="exit"
                                whileHover={{ x: 4 }}
                            >
                                <Card className={cn(
                                    'border-l-4',
                                    getAlertTheme(alert.alert_type),
                                    alert.is_resolved && 'opacity-50'
                                )}>
                                    <CardContent>
                                        <div className="flex items-start justify-between">
                                            <div className="flex items-start gap-4">
                                                {getAlertIcon(alert.alert_type)}
                                                <div>
                                                    <div className="flex items-center gap-2 mb-2">
                                                        <Badge variant={
                                                            alert.alert_type === 'breach' ? 'danger' :
                                                                alert.alert_type === 'deadline' ? 'warning' : 'info'
                                                        }>
                                                            {alert.alert_type.replace('_', ' ')}
                                                        </Badge>
                                                        {alert.is_resolved && (
                                                            <Badge variant="success">Resolved</Badge>
                                                        )}
                                                    </div>
                                                    <p className="text-text">{alert.message}</p>
                                                    <div className="flex items-center gap-4 mt-2 text-sm text-text-muted">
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
                                                <Button
                                                    onClick={() => handleResolve(alert.id)}
                                                    variant="secondary"
                                                    size="sm"
                                                >
                                                    Mark Resolved
                                                </Button>
                                            )}
                                        </div>
                                    </CardContent>
                                </Card>
                            </motion.div>
                        ))}
                    </AnimatePresence>
                )}
            </div>
        </motion.div>
    )
}
