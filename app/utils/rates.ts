import type { ApiRatesList } from '#shared/types/api'
import type { CountryEntry } from '#shared/utils/catalog'
import type { ProviderRates } from '~/composables/useCountryRates'
import { toDecimal, type Decimal } from './decimal'

export function rateOf(list: ApiRatesList | null | undefined, currency: string): Decimal | null {
	return toDecimal(list?.rates[currency]?.rate)
}

/**
 * Base-currency rates the calculator uses for a chosen "dollar" provider.
 * EUR (and the other fiat currencies) always come from the official source;
 * USDT always from the P2P market.
 */
export function buildCalculatorRates(country: CountryEntry, rates: ProviderRates, dollarProvider: string): Record<string, Decimal> {
	const official = country.providers.find(provider => provider.kind === 'official')
	const parallel = country.providers.find(provider => provider.kind === 'parallel')
	const result: Record<string, Decimal> = {}

	const officialList = official ? rates[official.slug] : null
	for (const [currency, rate] of Object.entries(officialList?.rates ?? {})) {
		const value = toDecimal(rate.rate)
		if (value) {
			result[currency] = value
		}
	}

	if (parallel) {
		const usdt = rateOf(rates[parallel.slug], parallel.dollarCurrency)
		if (usdt) {
			result[parallel.dollarCurrency] = usdt
		}
	}

	const chosen = country.providers.find(provider => provider.slug === dollarProvider)
	const dollar = chosen ? rateOf(rates[chosen.slug], chosen.dollarCurrency) : null
	if (dollar) {
		result.USD = dollar
	}

	// Only currencies the calculator knows how to name.
	const known = new Set(country.currencies.map(currency => currency.code))
	return Object.fromEntries(Object.entries(result).filter(([code]) => known.has(code)))
}

/** Percentage by which `parallel` is above `official` (the "brecha cambiaria"). */
export function gapPercent(official: Decimal, parallel: Decimal): Decimal {
	return parallel.dividedBy(official).minus(1).times(100)
}
