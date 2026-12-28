import { readdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { securityHeaders } from './config/security-headers'

// One file per page, plus `common`. Both languages have the same ones.
const localeFiles = (code: string) => readdirSync(fileURLToPath(new URL(`./i18n/locales/${code}`, import.meta.url)))
	.filter(file => file.endsWith('.json'))
	.sort()
	.map(file => `${code}/${file}`)

// Client-rendered management app (no SEO). The Nitro server is the BFF between
// the browser and exchange-rates-api. See .ai/decisions/0002.
export default defineNuxtConfig({
	compatibilityDate: '2026-10-01',
	devtools: { enabled: true },

	ssr: false,

	modules: ['@nuxt/ui', '@nuxtjs/i18n'],

	// Addresses are the same in every language; the choice is kept in a cookie
	// (`app/plugins/language.ts`).
	i18n: {
		defaultLocale: 'es',
		strategy: 'no_prefix',
		locales: [
			{ code: 'es', language: 'es', files: localeFiles('es') },
			{ code: 'en', language: 'en', files: localeFiles('en') },
		],
		detectBrowserLanguage: false,
	},

	css: ['~/assets/css/main.css'],

	app: {
		head: {
			htmlAttrs: { lang: 'es' },
			link: [{ rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' }],
			meta: [{ name: 'theme-color', content: '#0f766e' }],
		},
	},

	routeRules: {
		'/api/**': { headers: { 'cache-control': 'no-store' } },
	},

	// Production only: the CSP would get in the way of dev tooling.
	$production: {
		routeRules: {
			'/**': { headers: securityHeaders },
		},
	},

	runtimeConfig: {
		// Server-only (NUXT_* env vars override each key).
		apiBaseUrl: 'https://rates-api.jeaninformatico.com',
		// Seals the session cookie (≥ 32 chars). Required to sign in.
		sessionPassword: '',
	},

	icon: {
		serverBundle: { collections: ['lucide'] },
		// Ship the icons used by the app in the JS bundle; `.ts` covers the menu.
		clientBundle: { scan: { globInclude: ['app/**/*.{vue,ts}'] } },
	},

	// System fonts: nothing is downloaded from font providers.
	ui: {
		fonts: false,
	},

	typescript: {
		strict: true,
	},
})
