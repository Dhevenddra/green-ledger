/**
 * Upload Page
 * 
 * Handles document upload with drag-and-drop support.
 */
import React, { useState, useCallback } from 'react'
import { useDropzone } from 'react-dropzone'
import {
    Upload,
    FileText,
    CheckCircle,
    Loader2,
    X,
} from 'lucide-react'
import { documentsApi } from '../services/api'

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
        // Filter for PDFs only
        const pdfFiles = acceptedFiles.filter(f => f.name.toLowerCase().endsWith('.pdf'))

        if (pdfFiles.length === 0) {
            alert('Please upload PDF files only')
            return
        }

        // Add to upload queue
        const newUploads: UploadStatus[] = pdfFiles.map(file => ({
            file,
            status: 'pending',
        }))

        setUploads(prev => [...prev, ...newUploads])

        // Process each file
        for (let i = 0; i < pdfFiles.length; i++) {
            const file = pdfFiles[i]
            const uploadIndex = uploads.length + i

            // Update to uploading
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
        <div className="space-y-8 animate-fade-in">
            {/* Header */}
            <div>
                <h1 className="text-3xl font-bold text-white">Upload Documents</h1>
                <p className="text-dark-400 mt-1">
                    Upload loan agreements to extract ESG obligations automatically
                </p>
            </div>

            {/* Metadata Fields */}
            <div className="glass rounded-xl p-6">
                <h2 className="text-lg font-semibold text-white mb-4">Document Metadata (Optional)</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm text-dark-400 mb-2">Loan ID</label>
                        <input
                            type="text"
                            value={loanId}
                            onChange={(e) => setLoanId(e.target.value)}
                            placeholder="e.g., LOAN-2024-001"
                            className="w-full px-4 py-3 bg-dark-800 border border-dark-600 rounded-lg text-white placeholder-dark-500 focus:outline-none focus:border-primary-500"
                        />
                    </div>
                    <div>
                        <label className="block text-sm text-dark-400 mb-2">Borrower</label>
                        <input
                            type="text"
                            value={borrower}
                            onChange={(e) => setBorrower(e.target.value)}
                            placeholder="e.g., Acme Corporation"
                            className="w-full px-4 py-3 bg-dark-800 border border-dark-600 rounded-lg text-white placeholder-dark-500 focus:outline-none focus:border-primary-500"
                        />
                    </div>
                </div>
            </div>

            {/* Dropzone */}
            <div
                {...getRootProps()}
                className={`
          glass rounded-xl p-12 border-2 border-dashed cursor-pointer transition-all
          ${isDragActive
                        ? 'border-primary-500 bg-primary-500/10'
                        : 'border-dark-600 hover:border-primary-500/50'
                    }
        `}
            >
                <input {...getInputProps()} />
                <div className="flex flex-col items-center text-center">
                    <div className={`
            w-16 h-16 rounded-2xl flex items-center justify-center mb-4
            ${isDragActive ? 'bg-primary-500/20' : 'bg-dark-700'}
          `}>
                        <Upload className={`w-8 h-8 ${isDragActive ? 'text-primary-400' : 'text-dark-400'}`} />
                    </div>
                    <p className="text-xl font-semibold text-white mb-2">
                        {isDragActive ? 'Drop files here' : 'Drag & drop loan documents'}
                    </p>
                    <p className="text-dark-400">
                        or click to browse • PDF files only
                    </p>
                </div>
            </div>

            {/* Upload Queue */}
            {uploads.length > 0 && (
                <div className="glass rounded-xl p-6">
                    <div className="flex items-center justify-between mb-4">
                        <h2 className="text-lg font-semibold text-white">
                            Upload Queue ({successCount}/{uploads.length} complete)
                        </h2>
                        {successCount === uploads.length && uploads.length > 0 && (
                            <span className="badge-compliant px-3 py-1 rounded-full text-sm">
                                All uploads complete
                            </span>
                        )}
                    </div>

                    <div className="space-y-3">
                        {uploads.map((upload, index) => (
                            <div
                                key={index}
                                className="flex items-center justify-between p-4 bg-dark-800/50 rounded-lg"
                            >
                                <div className="flex items-center gap-3">
                                    <FileText className="w-5 h-5 text-dark-400" />
                                    <div>
                                        <p className="text-white">{upload.file.name}</p>
                                        <p className="text-dark-400 text-sm">
                                            {(upload.file.size / 1024 / 1024).toFixed(2)} MB
                                        </p>
                                    </div>
                                </div>

                                <div className="flex items-center gap-3">
                                    {upload.status === 'pending' && (
                                        <span className="text-dark-400 text-sm">Pending...</span>
                                    )}
                                    {upload.status === 'uploading' && (
                                        <Loader2 className="w-5 h-5 text-primary-400 animate-spin" />
                                    )}
                                    {upload.status === 'success' && (
                                        <div className="flex items-center gap-2">
                                            <CheckCircle className="w-5 h-5 text-emerald-400" />
                                            <span className="text-emerald-400 text-sm">Processing...</span>
                                        </div>
                                    )}
                                    {upload.status === 'error' && (
                                        <span className="text-red-400 text-sm">{upload.error}</span>
                                    )}

                                    <button
                                        onClick={() => removeUpload(index)}
                                        className="p-1 hover:bg-dark-700 rounded"
                                    >
                                        <X className="w-4 h-4 text-dark-400" />
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Info Box */}
            <div className="glass rounded-xl p-6 border-l-4 border-primary-500">
                <h3 className="text-white font-semibold mb-2">What happens after upload?</h3>
                <ol className="text-dark-400 space-y-2 list-decimal list-inside">
                    <li>Document text is extracted with page numbers preserved</li>
                    <li>ESG-related clauses are identified using AI</li>
                    <li>Obligations, KPIs, and deadlines are extracted</li>
                    <li>Document is indexed for RAG-based querying</li>
                </ol>
            </div>
        </div>
    )
}
