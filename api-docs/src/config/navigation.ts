import {
    FileText,
    Download,
    Key,
    Book,
    FolderOpen,
    MessageSquare,
    CheckCircle,
    Briefcase,
    Code,
    GraduationCap,
    Home,
    Upload,
    Leaf,
} from 'lucide-react'

export interface NavItem {
    title: string
    href: string
    icon?: React.ComponentType<{ className?: string }>
    items?: NavItem[]
}

export const navigation: NavItem[] = [
    {
        title: 'Overview',
        href: '/overview',
        icon: Home,
    },
    {
        title: 'Installation',
        href: '/installation',
        icon: Download,
    },
    {
        title: 'Authentication',
        href: '/authentication',
        icon: Key,
    },
    {
        title: 'API Reference',
        href: '/api-reference',
        icon: Book,
        items: [
            {
                title: 'Documents',
                href: '/api-reference/documents',
                icon: FileText,
            },
            {
                title: 'Clauses',
                href: '/api-reference/clauses',
                icon: Leaf,
            },
            {
                title: 'Chat (RAG)',
                href: '/api-reference/chat',
                icon: MessageSquare,
            },
            {
                title: 'Compliance',
                href: '/api-reference/compliance',
                icon: CheckCircle,
            },
            {
                title: 'Portfolio',
                href: '/api-reference/portfolio',
                icon: Briefcase,
            },
        ],
    },
    {
        title: 'SDK Examples',
        href: '/sdk',
        icon: Code,
    },
    {
        title: 'Tutorials',
        href: '/tutorials',
        icon: GraduationCap,
    },
]

export const apiCategories = [
    { tag: 'documents', title: 'Documents', description: 'Upload and manage loan documents' },
    { tag: 'clauses', title: 'Clauses', description: 'Extract and review ESG clauses' },
    { tag: 'chat', title: 'Chat (RAG)', description: 'AI-powered document Q&A' },
    { tag: 'compliance', title: 'Compliance', description: 'Track obligations and metrics' },
    { tag: 'portfolio', title: 'Portfolio', description: 'Portfolio-level analytics' },
]
