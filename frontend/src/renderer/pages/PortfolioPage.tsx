/**
 * Portfolio Page
 * 
 * Overview of all loans and their ESG compliance.
 */
import React, { useEffect, useState } from 'react'
import {
    Briefcase,
    FileText,
    CheckCircle,
    XCircle,
    Clock,
    TrendingUp,
} from 'lucide-react'
import { portfolioApi } from '../services/api'

interface LoanSummary {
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

export default function PortfolioPage() {
    const [loans, setLoans] = useState<LoanSummary[]>([])
    const [riskItems, setRiskItems] = useState<any[]>([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        loadData()
    }, [])

    const loadData = async () => {
        try {
            const [loanData, riskData] = await Promise.all([
                portfolioApi.byLoan(),
                portfolioApi.riskSummary(),
            ])
            setLoans(loanData.loans || [])
            setRiskItems(riskData.risk_items || [])
        } catch (error) {
            console.error('Failed to load portfolio data:', error)
        } finally {
            setLoading(false)
        }
    }

    const getComplianceStatus = (compliance: LoanSummary['compliance']) => {
        const total = compliance.compliant + compliance.non_compliant + compliance.pending
        if (total === 0) return { status: 'No data', color: 'text-dark-400', bg: 'bg-dark-700' }
        if (compliance.non_compliant > 0) return { status: 'At Risk', color: 'text-red-400', bg: 'bg-red-500/20' }
        if (compliance.pending > 0) return { status: 'Pending', color: 'text-amber-400', bg: 'bg-amber-500/20' }
        return { status: 'Compliant', color: 'text-emerald-400', bg: 'bg-emerald-500/20' }
    }

    return (
        <div className="space-y-6 animate-fade-in">
            {/* Header */}
            <div>
                <h1 className="text-3xl font-bold text-white">Loan Portfolio</h1>
                <p className="text-dark-400 mt-1">
                    ESG compliance overview across all loans
                </p>
            </div>

            {/* Summary Stats */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="glass rounded-xl p-4 flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-blue-500/20 flex items-center justify-center">
                        <FileText className="w-6 h-6 text-blue-400" />
                    </div>
                    <div>
                        <p className="text-2xl font-bold text-white">{loans.length}</p>
                        <p className="text-dark-400 text-sm">Total Loans</p>
                    </div>
                </div>

                <div className="glass rounded-xl p-4 flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-emerald-500/20 flex items-center justify-center">
                        <CheckCircle className="w-6 h-6 text-emerald-400" />
                    </div>
                    <div>
                        <p className="text-2xl font-bold text-white">
                            {loans.filter(l => l.compliance.non_compliant === 0 && l.compliance.compliant > 0).length}
                        </p>
                        <p className="text-dark-400 text-sm">Fully Compliant</p>
                    </div>
                </div>

                <div className="glass rounded-xl p-4 flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-red-500/20 flex items-center justify-center">
                        <XCircle className="w-6 h-6 text-red-400" />
                    </div>
                    <div>
                        <p className="text-2xl font-bold text-white">{riskItems.length}</p>
                        <p className="text-dark-400 text-sm">At Risk</p>
                    </div>
                </div>

                <div className="glass rounded-xl p-4 flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-primary-500/20 flex items-center justify-center">
                        <TrendingUp className="w-6 h-6 text-primary-400" />
                    </div>
                    <div>
                        <p className="text-2xl font-bold text-white">
                            {loans.reduce((acc, l) => acc + l.clause_count, 0)}
                        </p>
                        <p className="text-dark-400 text-sm">ESG Clauses</p>
                    </div>
                </div>
            </div>

            {/* Loans Table */}
            <div className="glass rounded-xl overflow-hidden">
                <div className="p-4 border-b border-dark-700">
                    <h2 className="text-lg font-semibold text-white">All Loans</h2>
                </div>

                {loading ? (
                    <div className="p-12 text-center">
                        <div className="loading-pulse inline-block">
                            <Briefcase className="w-8 h-8 text-primary-500" />
                        </div>
                    </div>
                ) : loans.length === 0 ? (
                    <div className="p-12 text-center">
                        <FileText className="w-12 h-12 text-dark-500 mx-auto mb-4" />
                        <p className="text-dark-400">No loans uploaded yet</p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead>
                                <tr className="border-b border-dark-700">
                                    <th className="text-left p-4 text-dark-400 font-medium">Document</th>
                                    <th className="text-left p-4 text-dark-400 font-medium">Loan ID</th>
                                    <th className="text-left p-4 text-dark-400 font-medium">Borrower</th>
                                    <th className="text-center p-4 text-dark-400 font-medium">ESG Clauses</th>
                                    <th className="text-center p-4 text-dark-400 font-medium">Compliance</th>
                                    <th className="text-center p-4 text-dark-400 font-medium">Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                {loans.map((loan) => {
                                    const status = getComplianceStatus(loan.compliance)
                                    return (
                                        <tr key={loan.document_id} className="border-b border-dark-800 hover:bg-dark-800/50">
                                            <td className="p-4">
                                                <div className="flex items-center gap-3">
                                                    <FileText className="w-5 h-5 text-dark-400" />
                                                    <span className="text-white">{loan.filename}</span>
                                                </div>
                                            </td>
                                            <td className="p-4 text-dark-300">{loan.loan_id}</td>
                                            <td className="p-4 text-dark-300">{loan.borrower}</td>
                                            <td className="p-4 text-center text-white">{loan.clause_count}</td>
                                            <td className="p-4">
                                                <div className="flex items-center justify-center gap-2">
                                                    <span className="text-emerald-400">{loan.compliance.compliant}✓</span>
                                                    <span className="text-red-400">{loan.compliance.non_compliant}✗</span>
                                                    <span className="text-amber-400">{loan.compliance.pending}⏳</span>
                                                </div>
                                            </td>
                                            <td className="p-4 text-center">
                                                <span className={`px-3 py-1 rounded-full text-xs ${status.bg} ${status.color}`}>
                                                    {status.status}
                                                </span>
                                            </td>
                                        </tr>
                                    )
                                })}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* Risk Items */}
            {riskItems.length > 0 && (
                <div className="glass rounded-xl p-6">
                    <h2 className="text-lg font-semibold text-white mb-4">Risk Summary</h2>
                    <div className="space-y-3">
                        {riskItems.map((item, i) => (
                            <div key={i} className="flex items-center justify-between p-4 bg-red-500/10 border border-red-500/20 rounded-lg">
                                <div>
                                    <p className="text-white">{item.borrower || item.loan_id}</p>
                                    <p className="text-dark-400 text-sm">
                                        {item.category} • KPI: {item.kpi || 'N/A'}
                                    </p>
                                </div>
                                {item.penalty && (
                                    <span className="text-red-400 text-sm max-w-xs truncate">
                                        {item.penalty}
                                    </span>
                                )}
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    )
}
