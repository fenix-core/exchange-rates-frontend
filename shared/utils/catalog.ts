// Countries and providers the site exposes. The BFF only proxies pairs listed
// here, so adding a country is: add an entry + make sure the API serves it.

export type ProviderKind = 'official' | 'parallel' | 'average'

export interface ProviderEntry {
	/** Path segment in the API: `/v1/{country}/{slug}`. */
	slug: string
	name: string
	description: string
	kind: ProviderKind
	/** Currency used as "the dollar" of this provider (USD, or USDT for P2P). */
	dollarCurrency: string
}

export interface CurrencyEntry {
	code: string
	symbol: string
	name: string
	/** Lowercase tokens the calculator accepts for this currency. */
	aliases: string[]
}

export interface CountryEntry {
	code: string
	name: string
	flag: string
	baseCurrency: string
	currencies: CurrencyEntry[]
	providers: ProviderEntry[]
}

export const COUNTRIES: CountryEntry[] = [
	{
		code: 've',
		name: 'Venezuela',
		flag: '🇻🇪',
		baseCurrency: 'VES',
		currencies: [
			{ code: 'VES', symbol: 'Bs', name: 'Bolívar', aliases: ['bs', 'bs.', 'bss', 'ves', 'bolivar', 'bolivares', 'bolívar', 'bolívares'] },
			{ code: 'USD', symbol: '$', name: 'Dólar', aliases: ['$', 'usd', 'us$', 'dolar', 'dolares', 'dólar', 'dólares'] },
			{ code: 'EUR', symbol: '€', name: 'Euro', aliases: ['€', 'eur', 'euro', 'euros'] },
			{ code: 'USDT', symbol: '₮', name: 'Tether', aliases: ['₮', 'usdt'] },
		],
		providers: [
			{
				slug: 'bcv',
				name: 'BCV',
				description: 'Tasa oficial del Banco Central de Venezuela.',
				kind: 'official',
				dollarCurrency: 'USD',
			},
			{
				slug: 'binance',
				name: 'Binance P2P',
				description: 'Precio de compra del USDT en el mercado P2P de Binance (referencia paralela).',
				kind: 'parallel',
				dollarCurrency: 'USDT',
			},
			{
				slug: 'promedio',
				name: 'Dólar Promedio',
				description: 'Promedio simple entre el dólar BCV y el USDT de Binance P2P.',
				kind: 'average',
				dollarCurrency: 'USD',
			},
		],
	},
]

export function findCountry(code: string): CountryEntry | undefined {
	return COUNTRIES.find(country => country.code === code.toLowerCase())
}

export function findProvider(countryCode: string, slug: string): ProviderEntry | undefined {
	return findCountry(countryCode)?.providers.find(provider => provider.slug === slug.toLowerCase())
}
