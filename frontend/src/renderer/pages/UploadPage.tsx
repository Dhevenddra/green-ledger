/**
 * Upload Page - Premium Dropzone Design
 * Light theme with glow effects
 */
import { useState, useCallback } from 'react'
import { useDropzone } from 'react-dropzone'
import { motion, AnimatePresence } from 'framer-motion'
import {
    UploadCloud,
    FileText,
    CheckCircle,
    Loader2,
    X,
    AlertCircle,
} from 'lucide-react'
import { documentsApi } from '../services/api'
import { cn, staggerContainer, staggerItem } from '../utils/motion'
import { Button } from '../components/ui/Button'
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/Card'
import { Badge } from '../components/ui/Badge'

interface UploadStatus {
    file: File
    status: 'pending' | 'uploading' | 'success' | 'error'
    error?: string
    document?: any
}

export default function UploadPage() {
    const [uploads, setUploads] = useState<UploadStatus[]>([])
    const [loanId, setLoanId] = useState('')
    const [borrower, setBorrower] = useState('')

    const onDrop = useCallback(async (acceptedFiles: File[]) => {
        const pdfFiles = acceptedFiles.filter(f => f.name.toLowerCase().endsWith('.pdf'))

        if (pdfFiles.length === 0) {
            alert('Please upload PDF files only')
            return
        }

        const newUploads: UploadStatus[] = pdfFiles.map(file => ({
            file,
            status: 'pending',
        }))

        setUploads(prev => [...prev, ...newUploads])

        for (let i = 0; i < pdfFiles.length; i++) {
            const file = pdfFiles[i]
            const uploadIndex = uploads.length + i

            setUploads(prev => prev.map((u, idx) =>
                idx === uploadIndex ? { ...u, status: 'uploading' } : u
            ))

            try {
                const result = await documentsApi.upload(file, loanId, borrower)
                setUploads(prev => prev.map((u, idx) =>
                    idx === uploadIndex ? { ...u, status: 'success', document: result } : u
                ))
            } catch (error: any) {
                setUploads(prev => prev.map((u, idx) =>
                    idx === uploadIndex ? {
                        ...u,
                        status: 'error',
                        error: error.response?.data?.detail || 'Upload failed'
                    } : u
                ))
            }
        }
    }, [loanId, borrower, uploads.length])

    const { getRootProps, getInputProps, isDragActive } = useDropzone({
        onDrop,
        accept: { 'application/pdf': ['.pdf'] },
    })

    const removeUpload = (index: number) => {
        setUploads(prev => prev.filter((_, i) => i !== index))
    }

    const successCount = uploads.filter(u => u.status === 'success').length

    return (
        <motion.div
            variants={staggerContainer}
            initial="initial"
            animate="animate"
            className="space-y-8"
        >
            {/* Header */}
            <motion.div variants={staggerItem} className="gradient-header rounded-card p-8 -mx-8 -mt-8 mb-8">
                <h1 className="text-display text-text">Upload Documents</h1>
                <p className="text-text-secondary mt-2">
                    Upload loan agreements to extract ESG obligations automatically
                </p>
            </motion.div>

            {/* Metadata Fields */}
            <motion.div variants={staggerItem}>
                <Card>
                    <CardHeader>
                        <CardTitle>Document Metadata (Optional)</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-text-secondary mb-2">Loan ID</label>
                                <input
                                    type="text"
                                    value={loanId}
                                    onChange={(e) => setLoanId(e.target.value)}
                                    placeholder="e.g., LOAN-2024-001"
                                    className="input"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-text-secondary mb-2">Borrower</label>
                                <input
                                    type="text"
                                    value={borrower}
                                    onChange={(e) => setBorrower(e.target.value)}
                                    placeholder="e.g., Acme Corporation"
                                    className="input"
                                />
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </motion.div>

            {/* Dropzone */}
            <motion.div variants={staggerItem}>
                <motion.div
                    whileHover={{ scale: 1.01 }}
                    {...getRootProps()}
                    className={cn(
                        'relative bg-surface border-2 border-dashed rounded-card p-16 cursor-pointer transition-all duration-300',
                        isDragActive
                            ? 'border-accent bg-accent-soft shadow-glow'
                            : 'border-border hover:border-accent/50 hover:shadow-card-hover'
                    )}
                >
                    <input {...getInputProps()} />
                    <div className="flex flex-col items-center text-center">
                        <motion.div
                            animate={isDragActive ? { scale: 1.1, y: -8 } : { scale: 1, y: 0 }}
                            className={cn(
                                'w-20 h-20 rounded-2xl flex items-center justify-center mb-6',
                                isDragActive ? 'bg-accent/20' : 'bg-background'
                            )}
                        >
                            <UploadCloud className={cn(
                                'w-10 h-10',
                                isDragActive ? 'text-accent' : 'text-text-muted'
                            )} />
                        </motion.div>
                        <p className="text-xl font-semibold text-text mb-2">
                            {isDragActive ? 'Drop files here' : 'Drag & drop loan documents'}
                        </p>
                        <p className="text-text-secondary">
                            or click to browse • PDF files only
                        </p>
                    </div>
                </motion.div>
            </motion.div>

            {/* Upload Queue */}
            <AnimatePresence>
                {uploads.length > 0 && (
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                    >
                        <Card>
                            <CardHeader>
                                <div className="flex items-center justify-between">
                                    <CardTitle>Upload Queue ({successCount}/{uploads.length} complete)</CardTitle>
                                    {successCount === uploads.length && uploads.length > 0 && (
                                        <Badge variant="success">✓ All complete</Badge>
                                    )}
                                </div>
                            </CardHeader>
                            <CardContent className="space-y-3">
                                {uploads.map((upload, index) => (
                                    <motion.div
                                        key={index}
                                        initial={{ opacity: 0, x: -20 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        className="flex items-center justify-between p-4 bg-background rounded-xl border border-border"
                                    >
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 rounded-lg bg-info-soft flex items-center justify-center">
                                                <FileText className="w-5 h-5 text-info" />
                                            </div>
                                            <div>
                                                <p className="text-text font-medium">{upload.file.name}</p>
                                                <p className="text-text-muted text-sm">
                                                    {(upload.file.size / 1024 / 1024).toFixed(2)} MB
                                                </p>
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-3">
                                            {upload.status === 'pending' && (
                                                <span className="text-text-muted text-sm">Pending...</span>
                                            )}
                                            {upload.status === 'uploading' && (
                                                <div className="flex items-center gap-2">
                                                    <Loader2 className="w-5 h-5 text-accent animate-spin" />
                                                    <span className="text-accent text-sm">Uploading...</span>
                                                </div>
                                            )}
                                            {upload.status === 'success' && (
                                                <div className="flex items-center gap-2">
                                                    <CheckCircle className="w-5 h-5 text-accent" />
                                                    <span className="text-accent text-sm">Processing...</span>
                                                </div>
                                            )}
                                            {upload.status === 'error' && (
                                                <div className="flex items-center gap-2">
                                                    <AlertCircle className="w-5 h-5 text-danger" />
                                                    <span className="text-danger text-sm">{upload.error}</span>
                                                </div>
                                            )}

                                            <button
                                                onClick={() => removeUpload(index)}
                                                className="p-2 hover:bg-background rounded-lg transition-colors"
                                            >
                                                <X className="w-4 h-4 text-text-muted hover:text-text" />
                                            </button>
                                        </div>
                                    </motion.div>
                                ))}
                            </CardContent>
                        </Card>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Info Box */}
            <motion.div variants={staggerItem}>
                <Card gradient>
                    <CardContent>
                        <h3 className="text-text font-semibold mb-3">What happens after upload?</h3>
                        <ol className="text-text-secondary space-y-2 list-decimal list-inside">
                            <li>Document text is extracted with page numbers preserved</li>
                            <li>ESG-related clauses are identified using AI</li>
                            <li>Obligations, KPIs, and deadlines are extracted</li>
                            <li>Document is indexed for RAG-based querying</li>
                        </ol>
                    </CardContent>
                </Card>
            </motion.div>
        </motion.div>
    )
}
