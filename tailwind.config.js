/** @type {import('tailwindcss').Config} */
const config = {
	darkMode: 'class',
	content: ['./src/**/*.{html,js,svelte,ts}'],
	theme: {
		extend: {
			colors: {
				accent: '#2383e2',
				'accent-dark': '#1a6bbf',
				black: 'rgb(26, 26, 26)',
				gray: {
					DEFAULT: 'rgb(120, 119, 116)',
					light: 'rgb(233, 233, 231)',
					dark: 'rgb(55, 53, 47)'
				},
				bg: 'rgb(255, 255, 255)',
				border: 'rgb(233, 233, 231)'
			},
			fontFamily: {
				sans: ['Rubik', 'sans-serif'],
				mono: [
					'JetBrains Mono',
					'Fira Code',
					'Cascadia Code',
					'ui-monospace',
					'monospace'
				]
			},
			fontSize: {
				base: ['20px', { lineHeight: '1.7' }]
			},
			maxWidth: {
				content: '720px',
				nav: '900px',
				hero: '1020px',
				bio: '520px'
			},
			borderRadius: {
				control: '6px',
				panel: '8px',
				hero: '12px'
			},
			boxShadow: {
				DEFAULT: '0 1px 3px rgba(0,0,0,0.06), 0 1px 2px rgba(0,0,0,0.04)'
			}
		}
	}
};

export default config;
