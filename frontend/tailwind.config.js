const config = {
    darkMode: ['class'],
    content: ['./index.html', './src/**/*.{ts,tsx}'],
    theme: {
        extend: {
            fontFamily: {
                sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
                display: ['Manrope', 'Inter', 'ui-sans-serif', 'sans-serif'],
                mono: ['JetBrains Mono', 'ui-monospace', 'SFMono-Regular', 'monospace'],
            },
            colors: {
                ink: {
                    950: '#050816',
                    900: '#0a1020',
                    850: '#10182d',
                    800: '#182238',
                    700: '#25324b',
                },
                accent: {
                    50: '#eefdfd',
                    100: '#d9f7f7',
                    200: '#b5eded',
                    300: '#7de0e0',
                    400: '#45c8c8',
                    500: '#22b0b0',
                    600: '#1b8f8f',
                    700: '#176f6f',
                },
                coral: {
                    400: '#ff9f8c',
                    500: '#ff7a5f',
                },
            },
            boxShadow: {
                soft: '0 12px 40px rgba(3, 6, 15, 0.35)',
                glow: '0 0 0 1px rgba(125, 224, 224, 0.18), 0 20px 60px rgba(34, 176, 176, 0.15)',
            },
            backgroundImage: {
                'radial-premium': 'radial-gradient(circle at top left, rgba(69, 200, 200, 0.18), transparent 28%), radial-gradient(circle at top right, rgba(255, 122, 95, 0.10), transparent 24%), linear-gradient(180deg, rgba(6, 10, 23, 0.97), rgba(8, 13, 28, 0.99))',
                'grid-soft': 'linear-gradient(rgba(255,255,255,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.04) 1px, transparent 1px)',
            },
            keyframes: {
                shimmer: {
                    '0%': { backgroundPosition: '-200% 0' },
                    '100%': { backgroundPosition: '200% 0' },
                },
                float: {
                    '0%, 100%': { transform: 'translateY(0px)' },
                    '50%': { transform: 'translateY(-6px)' },
                },
                pulseGlow: {
                    '0%, 100%': { opacity: '0.45' },
                    '50%': { opacity: '0.9' },
                },
            },
            animation: {
                shimmer: 'shimmer 2.2s linear infinite',
                float: 'float 6s ease-in-out infinite',
                pulseGlow: 'pulseGlow 2.5s ease-in-out infinite',
            },
        },
    },
    plugins: [],
};
export default config;
