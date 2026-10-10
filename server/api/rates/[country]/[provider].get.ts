import { findProvider } from '#shared/utils/catalog'

export default defineEventHandler(async (event) => {
	const country = (getRouterParam(event, 'country') ?? '').toLowerCase()
	const provider = (getRouterParam(event, 'provider') ?? '').toLowerCase()

	// Only catalogued pairs: this must not become an open proxy to the API.
	if (!findProvider(country, provider)) {
		throw createError({ statusCode: 404, statusMessage: 'Unknown country or provider' })
	}

	await requireHumanOrInternal(event)

	try {
		return await fetchProviderRates(country, provider)
	}
	catch {
		throw createError({ statusCode: 502, statusMessage: 'Rates source unavailable' })
	}
})
