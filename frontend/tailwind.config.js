/** @type {import('tailwindcss').Config} */
export default {
	content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
	theme: {
		extend: {
			fontFamily: {
				display: ['Fraunces', 'Georgia', 'serif'],
				sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
			},
			colors: {
				shelf: {
					950: '#0c1222',
					900: '#121c33',
					800: '#1a2744',
					700: '#243556',
				},
				parchment: {
					50: '#fdfbf7',
					100: '#f7f2e8',
					200: '#ebe3d4',
				},
				leaf: {
					500: '#3d8f6e',
					600: '#2f7358',
				},
				accent: {
					400: '#e8c547',
					500: '#d4a827',
				},
			},
			boxShadow: {
				card: '0 1px 2px rgba(12, 18, 34, 0.06), 0 8px 24px rgba(12, 18, 34, 0.08)',
				glow: '0 0 0 1px rgba(232, 197, 71, 0.25), 0 12px 40px rgba(12, 18, 34, 0.15)',
			},
			backgroundImage: {
				'grain':
					"url(\"data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.06'/%3E%3C/svg%3E\")",
			},
		},
	},
	plugins: [],
};
