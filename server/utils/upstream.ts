import type { ApiRatesList } from '#shared/types/api'

// One upstream call per provider per minute, no matter how many visitors:
// the API stays well inside its per-IP quota and pages render from cache
// while a refresh happens in the background (stale-while-revalidate).
export const fetchProviderRates = defineCachedFunction(
	async (country: string, provider: string): Promise<ApiRatesList> => {
		const { apiBaseUrl } = useRuntimeConfig()
		return await $fetch<ApiRatesList>(`/v1/${country}/${provider}`, {
			baseURL: apiBaseUrl,
			timeout: 8000,
			headers: { accept: 'application/json' },
		})
	},
	{
		name: 'provider-rates',
		maxAge: 60,
		swr: true,
		getKey: (country: string, provider: string) => `${country}:${provider}`,
	},
)
