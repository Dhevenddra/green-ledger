/** @type {import('tailwindcss').Config} */
export default {
    content: ['./src/**/*.{js,ts,jsx,tsx,html}'],
    theme: {
        extend: {
            colors: {
                // GreenLedger Light Theme - Premium Fintech
                background: '#F8FAFC',
                surface: '#FFFFFF',
                'surface-elevated': '#FFFFFF',
                text: {
                    DEFAULT: '#0F172A',
                    secondary: '#475569',
                    muted: '#94A3B8',
                },
                border: {
                    DEFAULT: '#E2E8F0',
                    light: '#F1F5F9',
                },
                accent: {
                    DEFAULT: '#22C55E',
                    light: '#4ADE80',
                    soft: '#DCFCE7',
                    muted: 'rgba(34, 197, 94, 0.1)',
                },
                danger: {
                    DEFAULT: '#EF4444',
                    soft: '#FEE2E2',
                    muted: 'rgba(239, 68, 68, 0.1)',
                },
                warning: {
                    DEFAULT: '#F59E0B',
                    soft: '#FEF3C7',
                    muted: 'rgba(245, 158, 11, 0.1)',
                },
                info: {
                    DEFAULT: '#3B82F6',
                    soft: '#DBEAFE',
                    muted: 'rgba(59, 130, 246, 0.1)',
                },
            },
            fontFamily: {
                sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
            },
            fontSize: {
                'display': ['3rem', { lineHeight: '1.1', fontWeight: '700', letterSpacing: '-0.02em' }],
                'h1': ['2rem', { lineHeight: '1.2', fontWeight: '600', letterSpacing: '-0.01em' }],
                'h2': ['1.5rem', { lineHeight: '1.3', fontWeight: '600' }],
                'h3': ['1.25rem', { lineHeight: '1.4', fontWeight: '600' }],
                'body': ['1rem', { lineHeight: '1.6' }],
                'small': ['0.875rem', { lineHeight: '1.5' }],
                'caption': ['0.75rem', { lineHeight: '1.4' }],
            },
            borderRadius: {
                'card': '16px',
                'button': '9999px',
                'input': '12px',
            },
            boxShadow: {
                'card': '0 1px 3px rgba(0, 0, 0, 0.05), 0 1px 2px rgba(0, 0, 0, 0.1)',
                'card-hover': '0 4px 20px rgba(0, 0, 0, 0.08), 0 2px 4px rgba(0, 0, 0, 0.04)',
                'glow': '0 0 20px rgba(34, 197, 94, 0.2)',
                'glow-strong': '0 0 30px rgba(34, 197, 94, 0.3)',
                'float': '0 8px 30px rgba(0, 0, 0, 0.12)',
                'input': '0 1px 2px rgba(0, 0, 0, 0.05)',
            },
            backgroundImage: {
                'gradient-accent': 'linear-gradient(135deg, #22C55E 0%, #10B981 100%)',
                'gradient-accent-soft': 'linear-gradient(135deg, rgba(34, 197, 94, 0.1) 0%, rgba(16, 185, 129, 0.1) 100%)',
                'gradient-header': 'linear-gradient(180deg, #F8FAFC 0%, #FFFFFF 100%)',
                'gradient-radial': 'radial-gradient(circle at center, var(--tw-gradient-stops))',
                'texture-grid': 'url("data:image/svg+xml,%3Csvg width=\'60\' height=\'60\' viewBox=\'0 0 60 60\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cg fill=\'none\' fill-rule=\'evenodd\'%3E%3Cg fill=\'%23E2E8F0\' fill-opacity=\'0.4\'%3E%3Cpath d=\'M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z\'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")',
            },
            animation: {
                'fade-in': 'fadeIn 0.3s ease-out',
                'slide-up': 'slideUp 0.3s ease-out',
                'slide-down': 'slideDown 0.3s ease-out',
                'scale-in': 'scaleIn 0.2s ease-out',
                'glow-pulse': 'glowPulse 2s ease-in-out infinite',
                'float': 'float 3s ease-in-out infinite',
            },
            keyframes: {
                fadeIn: {
                    '0%': { opacity: '0' },
                    '100%': { opacity: '1' },
                },
                slideUp: {
                    '0%': { transform: 'translateY(10px)', opacity: '0' },
                    '100%': { transform: 'translateY(0)', opacity: '1' },
                },
                slideDown: {
                    '0%': { transform: 'translateY(-10px)', opacity: '0' },
                    '100%': { transform: 'translateY(0)', opacity: '1' },
                },
                scaleIn: {
                    '0%': { transform: 'scale(0.95)', opacity: '0' },
                    '100%': { transform: 'scale(1)', opacity: '1' },
                },
                glowPulse: {
                    '0%, 100%': { boxShadow: '0 0 20px rgba(34, 197, 94, 0.2)' },
                    '50%': { boxShadow: '0 0 30px rgba(34, 197, 94, 0.4)' },
                },
                float: {
                    '0%, 100%': { transform: 'translateY(0)' },
                    '50%': { transform: 'translateY(-5px)' },
                },
            },
            transitionTimingFunction: {
                'spring': 'cubic-bezier(0.34, 1.56, 0.64, 1)',
                'smooth': 'cubic-bezier(0.4, 0, 0.2, 1)',
            },
        },
    },
    plugins: [],
}
