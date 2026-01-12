/**
 * Portfolio Page - Loan Portfolio Overview
 * Light theme with summary cards and collapsible loans
 */
import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
    Briefcase,
    ChevronDown,
    AlertTriangle,
    CheckCircle,
    Clock,
    FileText,
} from 'lucide-react'
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts'
import { complianceApi, portfolioApi } from '../services/api'
import { cn, staggerContainer, staggerItem, expandVariants } from '../utils/motion'
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/Card'
import { Badge } from '../components/ui/Badge'

// Match the actual API response structure
interface Loan {
    document_id: number
    filename: string
    loan_id: string
    borrower: string
    processed: boolean
    clause_count: number
    compliance: {
        compliant: number
        non_compliant: number
        pending: number
    }
}

interface Risk {
    obligation_id: number
    kpi: string
    target: string
    loan_id: string
    category: string
}

const CHART_COLORS = {
    compliant: '#22C55E',
    non_compliant: '#EF4444',
    pending: '#F59E0B',
}

export default function PortfolioPage() {
    const [loans, setLoans] = useState<Loan[]>([])
    const [risks, setRisks] = useState<Risk[]>([])
    const [loading, setLoading] = useState(true)
    const [expandedLoan, setExpandedLoan] = useState<number | null>(null)

    useEffect(() => {
        const loadData = async () => {
            try {
                const [loansData, riskData] = await Promise.all([
                    portfolioApi.byLoan(),
                    portfolioApi.riskSummary(),
                ])

                setLoans(loansData.loans || [])
                setRisks(riskData.risk_items || [])
            } catch (error) {
                console.error('Failed to load portfolio:', error)
            } finally {
                setLoading(false)
            }
        }
        loadData()
    }, [])

    // Calculate totals from the actual data structure
    const totalCompliant = loans.reduce((sum, l) => sum + (l.compliance?.compliant || 0), 0)
    const totalNonCompliant = loans.reduce((sum, l) => sum + (l.compliance?.non_compliant || 0), 0)
    const totalPending = loans.reduce((sum, l) => sum + (l.compliance?.pending || 0), 0)

    const complianceData = [
        { name: 'Compliant', value: totalCompliant, color: CHART_COLORS.compliant },
        { name: 'Non-Compliant', value: totalNonCompliant, color: CHART_COLORS.non_compliant },
        { name: 'Pending', value: totalPending, color: CHART_COLORS.pending },
    ].filter(d => d.value > 0)

    return (
        <motion.div
            variants={staggerContainer}
            initial="initial"
            animate="animate"
            className="space-y-8"
        >
            {/* Header */}
            <motion.div variants={staggerItem} className="gradient-header rounded-card p-8 -mx-8 -mt-8 mb-8">
                <h1 className="text-display text-text">Loan Portfolio</h1>
                <p className="text-text-secondary mt-2">
                    Monitor ESG compliance across your sustainability-linked loans
                </p>
            </motion.div>

            {/* Stats Row */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                {[
                    { label: 'Documents', value: loans.length, icon: FileText, color: 'info' },
                    { label: 'Compliant', value: totalCompliant, icon: CheckCircle, color: 'success' },
                    { label: 'Non-Compliant', value: totalNonCompliant, icon: AlertTriangle, color: 'danger' },
                    { label: 'Pending', value: totalPending, icon: Clock, color: 'warning' },
                ].map((stat) => (
                    <motion.div key={stat.label} variants={staggerItem}>
                        <Card hoverable>
                            <CardContent className="flex items-center gap-4">
                                <div className={cn(
                                    'w-12 h-12 rounded-xl flex items-center justify-center',
                                    stat.color === 'success' && 'bg-accent-soft',
                                    stat.color === 'info' && 'bg-info-soft',
                                    stat.color === 'warning' && 'bg-warning-soft',
                                    stat.color === 'danger' && 'bg-danger-soft',
                                )}>
                                    <stat.icon className={cn(
                                        'w-6 h-6',
                                        stat.color === 'success' && 'text-accent',
                                        stat.color === 'info' && 'text-info',
                                        stat.color === 'warning' && 'text-warning',
                                        stat.color === 'danger' && 'text-danger',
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

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Compliance Chart */}
                <motion.div variants={staggerItem}>
                    <Card>
                        <CardHeader>
                            <CardTitle>Portfolio Compliance</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="h-48">
                                {complianceData.length > 0 ? (
                                    <ResponsiveContainer width="100%" height="100%">
                                        <PieChart>
                                            <Pie
                                                data={complianceData}
                                                cx="50%"
                                                cy="50%"
                                                innerRadius={50}
                                                outerRadius={70}
                                                paddingAngle={4}
                                                dataKey="value"
                                            >
                                                {complianceData.map((entry, index) => (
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
                                    <div className="h-full flex items-center justify-center text-text-muted">
                                        No compliance data
                                    </div>
                                )}
                            </div>
                            <div className="flex justify-center gap-4 mt-4">
                                {complianceData.map((item, i) => (
                                    <div key={i} className="flex items-center gap-2">
                                        <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
                                        <span className="text-sm text-text-secondary">{item.name}</span>
                                    </div>
                                ))}
                            </div>
                        </CardContent>
                    </Card>
                </motion.div>

                {/* Documents/Loans List */}
                <motion.div variants={staggerItem} className="lg:col-span-2">
                    <Card>
                        <CardHeader>
                            <CardTitle>Documents ({loans.length})</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-3">
                            {loading ? (
                                <div className="py-8 text-center">
                                    <motion.div
                                        animate={{ scale: [1, 1.1, 1] }}
                                        transition={{ duration: 1.5, repeat: Infinity }}
                                    >
                                        <Briefcase className="w-8 h-8 text-accent mx-auto" />
                                    </motion.div>
                                </div>
                            ) : loans.length === 0 ? (
                                <div className="py-8 text-center">
                                    <Briefcase className="w-12 h-12 text-text-muted mx-auto mb-3" />
                                    <p className="text-text-secondary">No documents found</p>
                                    <p className="text-text-muted text-sm mt-1">Upload documents to see them here</p>
                                </div>
                            ) : (
                                loans.map((loan) => {
                                    const totalObligations = (loan.compliance?.compliant || 0) +
                                        (loan.compliance?.non_compliant || 0) +
                                        (loan.compliance?.pending || 0)

                                    return (
                                        <div key={loan.document_id} className="border border-border rounded-xl overflow-hidden">
                                            <motion.button
                                                whileHover={{ backgroundColor: '#F8FAFC' }}
                                                onClick={() => setExpandedLoan(expandedLoan === loan.document_id ? null : loan.document_id)}
                                                className="w-full p-4 flex items-center justify-between text-left"
                                            >
                                                <div className="flex-1 min-w-0">
                                                    <p className="font-semibold text-text truncate">{loan.filename}</p>
                                                    <p className="text-sm text-text-secondary">
                                                        {loan.loan_id !== 'Not specified' ? loan.loan_id : 'No Loan ID'}
                                                        {loan.borrower !== 'Not specified' && ` • ${loan.borrower}`}
                                                    </p>
                                                </div>
                                                <div className="flex items-center gap-4 ml-4">
                                                    <div className="flex gap-2">
                                                        {(loan.compliance?.compliant || 0) > 0 && (
                                                            <Badge variant="success">{loan.compliance.compliant}</Badge>
                                                        )}
                                                        {(loan.compliance?.non_compliant || 0) > 0 && (
                                                            <Badge variant="danger">{loan.compliance.non_compliant}</Badge>
                                                        )}
                                                        {(loan.compliance?.pending || 0) > 0 && (
                                                            <Badge variant="warning">{loan.compliance.pending}</Badge>
                                                        )}
                                                    </div>
                                                    <motion.div
                                                        animate={{ rotate: expandedLoan === loan.document_id ? 180 : 0 }}
                                                    >
                                                        <ChevronDown className="w-5 h-5 text-text-muted" />
                                                    </motion.div>
                                                </div>
                                            </motion.button>

                                            <AnimatePresence>
                                                {expandedLoan === loan.document_id && (
                                                    <motion.div
                                                        variants={expandVariants}
                                                        initial="collapsed"
                                                        animate="expanded"
                                                        exit="collapsed"
                                                        className="border-t border-border bg-background overflow-hidden"
                                                    >
                                                        <div className="p-4 grid grid-cols-4 gap-4 text-sm">
                                                            <div>
                                                                <p className="text-text-muted">Clauses</p>
                                                                <p className="text-text font-medium">{loan.clause_count || 0}</p>
                                                            </div>
                                                            <div>
                                                                <p className="text-text-muted">Obligations</p>
                                                                <p className="text-text font-medium">{totalObligations}</p>
                                                            </div>
                                                            <div>
                                                                <p className="text-text-muted">Compliance Rate</p>
                                                                <p className="text-text font-medium">
                                                                    {totalObligations > 0
                                                                        ? Math.round(((loan.compliance?.compliant || 0) / totalObligations) * 100)
                                                                        : 0}%
                                                                </p>
                                                            </div>
                                                            <div>
                                                                <p className="text-text-muted">Status</p>
                                                                <p className={cn(
                                                                    'font-medium',
                                                                    loan.processed ? 'text-accent' : 'text-warning'
                                                                )}>
                                                                    {loan.processed ? 'Processed' : 'Processing...'}
                                                                </p>
                                                            </div>
                                                        </div>
                                                    </motion.div>
                                                )}
                                            </AnimatePresence>
                                        </div>
                                    )
                                })
                            )}
                        </CardContent>
                    </Card>
                </motion.div>
            </div>

            {/* High Risk Items */}
            {risks.length > 0 && (
                <motion.div variants={staggerItem}>
                    <Card>
                        <CardHeader>
                            <div className="flex items-center justify-between">
                                <CardTitle>High Risk Items</CardTitle>
                                <Badge variant="danger">{risks.length} non-compliant</Badge>
                            </div>
                        </CardHeader>
                        <CardContent className="space-y-3">
                            {risks.map((risk) => (
                                <motion.div
                                    key={risk.obligation_id}
                                    whileHover={{ x: 4 }}
                                    className="p-4 bg-danger-soft border border-danger/20 rounded-xl"
                                >
                                    <div className="flex items-center gap-2 mb-2">
                                        <AlertTriangle className="w-4 h-4 text-danger" />
                                        <span className="text-text font-medium">{risk.kpi}</span>
                                    </div>
                                    <div className="flex gap-4 text-sm text-text-secondary">
                                        <span>Target: {risk.target || '-'}</span>
                                        <span>Loan: {risk.loan_id || '-'}</span>
                                        <Badge variant={
                                            risk.category === 'Environmental' ? 'environmental' :
                                                risk.category === 'Social' ? 'social' : 'governance'
                                        }>{risk.category}</Badge>
                                    </div>
                                </motion.div>
                            ))}
                        </CardContent>
                    </Card>
                </motion.div>
            )}
        </motion.div>
    )
}
