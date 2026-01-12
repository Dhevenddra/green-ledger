/**
 * Dashboard Page - Premium Fintech Design
 * Light theme with gradient headers and animated cards
 */
import { useState } from 'react'
import { motion } from 'framer-motion'
import {
    FileText,
    Leaf,
    CheckCircle,
    AlertCircle,
    RefreshCw,
    Trash2,
    Clock,
} from 'lucide-react'
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Tooltip } from 'recharts'
import { useData } from '../context/DataContext'
import { documentsApi } from '../services/api'
import { staggerContainer, staggerItem, cn } from '../utils/motion'
import { Button } from '../components/ui/Button'
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/Card'
import { Badge } from '../components/ui/Badge'

const CHART_COLORS = {
    approved: '#22C55E',
    pending: '#F59E0B',
    rejected: '#EF4444',
    environmental: '#22C55E',
    social: '#3B82F6',
    governance: '#8B5CF6',
}

export default function DashboardPage() {
    const { portfolioSummary, clauseStats, alerts, refresh, loading } = useData()
    const [resetLoading, setResetLoading] = useState(false)
    const [refreshing, setRefreshing] = useState(false)

    const handleRefresh = async () => {
        setRefreshing(true)
        const startTime = Date.now()
        try {
            await refresh()
        } finally {
            // Ensure animation runs for at least 600ms for smooth feel
            const elapsed = Date.now() - startTime
            const minDuration = 600
            if (elapsed < minDuration) {
                await new Promise(resolve => setTimeout(resolve, minDuration - elapsed))
            }
            setRefreshing(false)
        }
    }

    const handleReset = async () => {
        if (!confirm('This will delete all documents, clauses, and obligations. Continue?')) return
        setResetLoading(true)
        try {
            await documentsApi.resetAll()
            await refresh()
        } catch (error) {
            console.error('Reset failed:', error)
        } finally {
            setResetLoading(false)
        }
    }

    // Build review data from clauseStats
    const reviewData = [
        { name: 'Approved', value: clauseStats?.by_review_status?.APPROVED || 0, color: CHART_COLORS.approved },
        { name: 'Pending', value: clauseStats?.by_review_status?.REQUIRES_REVIEW || 0, color: CHART_COLORS.pending },
        { name: 'Rejected', value: clauseStats?.by_review_status?.REJECTED || 0, color: CHART_COLORS.rejected },
    ].filter(d => d.value > 0)

    // Build category data from clauseStats
    const categoryData = [
        { name: 'Environmental', value: clauseStats?.by_category?.Environmental || 0, color: CHART_COLORS.environmental },
        { name: 'Social', value: clauseStats?.by_category?.Social || 0, color: CHART_COLORS.social },
        { name: 'Governance', value: clauseStats?.by_category?.Governance || 0, color: CHART_COLORS.governance },
    ]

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
                        <h1 className="text-display text-text">ESG Dashboard</h1>
                        <p className="text-text-secondary mt-2">
                            Monitor your sustainability-linked loan obligations
                        </p>
                        <div className="flex items-center gap-2 mt-4 text-sm text-text-muted">
                            <Clock className="w-4 h-4" />
                            <span>Last updated: {new Date().toLocaleString()}</span>
                        </div>
                    </div>
                    <div className="flex items-center gap-3">
                        <motion.button
                            onClick={handleRefresh}
                            disabled={refreshing || loading}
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
                                animate={refreshing ? { rotate: 360 } : { rotate: 0 }}
                                transition={refreshing ? { duration: 0.8, repeat: Infinity, ease: 'linear' } : {}}
                            >
                                <RefreshCw className="w-4 h-4" />
                            </motion.span>
                            {refreshing ? 'Refreshing...' : 'Refresh'}
                        </motion.button>
                        <Button
                            onClick={handleReset}
                            disabled={resetLoading}
                            variant="ghost"
                            size="md"
                        >
                            <Trash2 className="w-4 h-4" />
                            Reset All
                        </Button>
                    </div>
                </div>
            </motion.div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {[
                    { label: 'Total Documents', value: portfolioSummary?.documents?.total || 0, icon: FileText, color: 'info' },
                    { label: 'ESG Clauses', value: clauseStats?.total || 0, icon: Leaf, color: 'success' },
                    { label: 'Approved', value: clauseStats?.by_review_status?.APPROVED || 0, icon: CheckCircle, color: 'success' },
                    { label: 'Active Alerts', value: alerts?.length || portfolioSummary?.alerts?.active || 0, icon: AlertCircle, color: 'warning' },
                ].map((stat, i) => (
                    <motion.div key={stat.label} variants={staggerItem}>
                        <Card hoverable className="overflow-hidden">
                            <CardContent className="flex items-center gap-4">
                                <div className={cn(
                                    'w-12 h-12 rounded-xl flex items-center justify-center',
                                    stat.color === 'success' && 'bg-accent-soft',
                                    stat.color === 'info' && 'bg-info-soft',
                                    stat.color === 'warning' && 'bg-warning-soft',
                                )}>
                                    <stat.icon className={cn(
                                        'w-6 h-6',
                                        stat.color === 'success' && 'text-accent',
                                        stat.color === 'info' && 'text-info',
                                        stat.color === 'warning' && 'text-warning',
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

            {/* Charts Row */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Review Status Chart */}
                <motion.div variants={staggerItem}>
                    <Card>
                        <CardHeader>
                            <CardTitle>Clause Review Status</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="h-64 flex items-center justify-center">
                                {reviewData.length > 0 ? (
                                    <ResponsiveContainer width="100%" height="100%">
                                        <PieChart>
                                            <Pie
                                                data={reviewData}
                                                cx="50%"
                                                cy="50%"
                                                innerRadius={60}
                                                outerRadius={90}
                                                paddingAngle={4}
                                                dataKey="value"
                                            >
                                                {reviewData.map((entry, index) => (
                                                    <Cell key={index} fill={entry.color} />
                                                ))}
                                            </Pie>
                                            <Tooltip
                                                contentStyle={{
                                                    background: '#fff',
                                                    border: '1px solid #E2E8F0',
                                                    borderRadius: '12px',
                                                }}
                                            />
                                        </PieChart>
                                    </ResponsiveContainer>
                                ) : (
                                    <p className="text-text-muted">No clause data yet</p>
                                )}
                            </div>
                            <div className="flex justify-center gap-6 mt-4">
                                {reviewData.map((item, i) => (
                                    <div key={i} className="flex items-center gap-2">
                                        <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
                                        <span className="text-sm text-text-secondary">{item.name} ({item.value})</span>
                                    </div>
                                ))}
                            </div>
                        </CardContent>
                    </Card>
                </motion.div>

                {/* ESG Categories Chart */}
                <motion.div variants={staggerItem}>
                    <Card>
                        <CardHeader>
                            <CardTitle>ESG Categories</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="h-64">
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart data={categoryData} layout="vertical">
                                        <XAxis type="number" stroke="#94A3B8" fontSize={12} />
                                        <YAxis
                                            type="category"
                                            dataKey="name"
                                            stroke="#94A3B8"
                                            fontSize={12}
                                            width={100}
                                        />
                                        <Tooltip
                                            contentStyle={{
                                                background: '#fff',
                                                border: '1px solid #E2E8F0',
                                                borderRadius: '12px',
                                            }}
                                        />
                                        <Bar dataKey="value" radius={[0, 6, 6, 0]}>
                                            {categoryData.map((entry, index) => (
                                                <Cell key={index} fill={entry.color} />
                                            ))}
                                        </Bar>
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>
                        </CardContent>
                    </Card>
                </motion.div>
            </div>

            {/* Recent Activity */}
            <motion.div variants={staggerItem}>
                <Card>
                    <CardHeader>
                        <div className="flex items-center justify-between">
                            <CardTitle>Recent Alerts</CardTitle>
                            <Badge variant="warning">{alerts?.length || 0} Active</Badge>
                        </div>
                    </CardHeader>
                    <CardContent>
                        {(alerts?.length || 0) === 0 ? (
                            <div className="text-center py-8">
                                <CheckCircle className="w-12 h-12 text-accent mx-auto mb-3" />
                                <p className="text-text-secondary">All clear! No active alerts.</p>
                            </div>
                        ) : (
                            <p className="text-text-secondary">View alerts page for details.</p>
                        )}
                    </CardContent>
                </Card>
            </motion.div>
        </motion.div>
    )
}
