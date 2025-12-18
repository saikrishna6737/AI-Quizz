/** @type {import('tailwindcss').Config} */
module.exports = {
    darkMode: ["class"],
    content: [
        './pages/**/*.{js,jsx}',
        './components/**/*.{js,jsx}',
        './app/**/*.{js,jsx}',
        './src/**/*.{js,jsx}',
    ],
    prefix: "",
    theme: {
        container: {
            center: true,
            padding: "2rem",
            screens: {
                "2xl": "1400px",
            },
        },
        extend: {
            colors: {
                border: "var(--color-border)", // slate-200
                input: "var(--color-input)", // slate-200
                ring: "var(--color-ring)", // blue-600
                background: "var(--color-background)", // gray-50
                foreground: "var(--color-foreground)", // slate-800
                surface: "var(--color-surface)", // white
                primary: {
                    DEFAULT: "var(--color-primary)", // blue-600
                    foreground: "var(--color-primary-foreground)", // white
                },
                secondary: {
                    DEFAULT: "var(--color-secondary)", // slate-500
                    foreground: "var(--color-secondary-foreground)", // white
                },
                destructive: {
                    DEFAULT: "var(--color-destructive)", // red-600
                    foreground: "var(--color-destructive-foreground)", // white
                },
                muted: {
                    DEFAULT: "var(--color-muted)", // slate-100
                    foreground: "var(--color-muted-foreground)", // slate-500
                },
                accent: {
                    DEFAULT: "var(--color-accent)", // emerald-500
                    foreground: "var(--color-accent-foreground)", // white
                },
                popover: {
                    DEFAULT: "var(--color-popover)", // white
                    foreground: "var(--color-popover-foreground)", // slate-800
                },
                card: {
                    DEFAULT: "var(--color-card)", // white
                    foreground: "var(--color-card-foreground)", // slate-800
                },
                success: {
                    DEFAULT: "var(--color-success)", // emerald-600
                    foreground: "var(--color-success-foreground)", // white
                },
                warning: {
                    DEFAULT: "var(--color-warning)", // amber-600
                    foreground: "var(--color-warning-foreground)", // white
                },
                error: {
                    DEFAULT: "var(--color-error)", // red-600
                    foreground: "var(--color-error-foreground)", // white
                },
                text: {
                    primary: "var(--color-text-primary)", // slate-800
                    secondary: "var(--color-text-secondary)", // slate-500
                },
            },
            borderRadius: {
                lg: "var(--radius)",
                md: "calc(var(--radius) - 2px)",
                sm: "calc(var(--radius) - 4px)",
            },
            fontFamily: {
                heading: ['Inter', 'sans-serif'],
                body: ['Inter', 'sans-serif'],
                caption: ['Inter', 'sans-serif'],
                mono: ['JetBrains Mono', 'monospace'],
            },
            fontWeight: {
                normal: '400',
                medium: '500',
                semibold: '600',
            },
            boxShadow: {
                'subtle': '0 1px 3px rgba(0, 0, 0, 0.1)',
                'elevated': '0 4px 6px rgba(0, 0, 0, 0.07)',
            },
            transitionDuration: {
                '150': '150ms',
                '200': '200ms',
            },
            transitionTimingFunction: {
                'ease-out': 'ease-out',
                'ease-in-out': 'ease-in-out',
                'spring': 'cubic-bezier(0.34, 1.56, 0.64, 1)',
            },
            keyframes: {
                "accordion-down": {
                    from: { height: "0" },
                    to: { height: "var(--radix-accordion-content-height)" },
                },
                "accordion-up": {
                    from: { height: "var(--radix-accordion-content-height)" },
                    to: { height: "0" },
                },
                pulse: {
                    '0%, 100%': { opacity: '1' },
                    '50%': { opacity: '0.5' },
                },
            },
            animation: {
                "accordion-down": "accordion-down 0.2s ease-out",
                "accordion-up": "accordion-up 0.2s ease-out",
                "pulse": "pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite",
            },
        },
    },
    plugins: [],
}
