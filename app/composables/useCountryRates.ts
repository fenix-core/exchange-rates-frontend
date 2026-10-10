import type { ApiRatesList } from '#shared/types/api'
import { findCountry, type CountryEntry } from '#shared/utils/catalog'

export type ProviderRates = Record<string, ApiRatesList | null>

/** Set when a client-side refresh hits the captcha gate; `CaptchaGate` reacts to it. */
export function useCaptchaRequired() {
	return useState('captcha-required', () => false)
}

function isCaptchaRejection(reason: unknown): boolean {
	const error = reason as { statusCode?: number, data?: { data?: { captchaRequired?: boolean } } }
	return error?.statusCode === 403 || error?.data?.data?.captchaRequired === true
}

/**
 * Rates of every provider of a country, fetched through our BFF. One failing
 * provider yields `null` for its slot instead of breaking the whole page.
 */
export function useCountryRates(countryCode: string) {
	const country = findCountry(countryCode) as CountryEntry
	const requestFetch = useRequestFetch()
	const captchaRequired = useCaptchaRequired()
	const config = useRuntimeConfig()
	// Private runtime config only exists on the server: the token never ships to the browser.
	const headers: Record<string, string> = import.meta.server && config.internalToken
		? { 'x-internal-token': config.internalToken }
		: {}

	const asyncData = useAsyncData(`rates:${country.code}`, async () => {
		const settled = await Promise.allSettled(
			country.providers.map(provider =>
				requestFetch<ApiRatesList>(`/api/rates/${country.code}/${provider.slug}`, { headers }),
			),
		)
		if (import.meta.client && settled.some(result => result.status === 'rejected' && isCaptchaRejection(result.reason))) {
			captchaRequired.value = true
		}
		return Object.fromEntries(
			country.providers.map((provider, index) => {
				const result = settled[index]
				return [provider.slug, result?.status === 'fulfilled' ? result.value : null]
			}),
		) as ProviderRates
	}, { dedupe: 'defer' })

	return { country, ...asyncData }
}
