/**
 * GreenLedger Main App Component
 */
import React from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { DataProvider } from './context/DataContext'
import Layout from './components/Layout/Layout'
import DashboardPage from './pages/DashboardPage'
import UploadPage from './pages/UploadPage'
import ClausesPage from './pages/ClausesPage'
import ChatPage from './pages/ChatPage'
import AlertsPage from './pages/AlertsPage'
import PortfolioPage from './pages/PortfolioPage'

function App() {
    return (
        <BrowserRouter>
            <DataProvider>
                <Layout>
                    <Routes>
                        <Route path="/" element={<Navigate to="/dashboard" replace />} />
                        <Route path="/dashboard" element={<DashboardPage />} />
                        <Route path="/upload" element={<UploadPage />} />
                        <Route path="/clauses" element={<ClausesPage />} />
                        <Route path="/chat" element={<ChatPage />} />
                        <Route path="/alerts" element={<AlertsPage />} />
                        <Route path="/portfolio" element={<PortfolioPage />} />
                    </Routes>
                </Layout>
            </DataProvider>
        </BrowserRouter>
    )
}

export default App
