import type { H3Event } from 'h3'

export interface TokenPair {
	access_token: string
	expires_in: number
	refresh_token: string
}

export type ApiMethod = 'GET' | 'POST' | 'PUT' | 'DELETE'

interface ApiRequest {
	method?: ApiMethod
	query?: Record<string, unknown>
	body?: Record<string, unknown>
	accessToken?: string
}

// Calls exchange-rates-api. X-Forwarded-For is passed on untouched so the API's
// per-IP login limit sees the visitor instead of this server.
export async function callApi<T>(event: H3Event, path: string, request: ApiRequest = {}): Promise<T> {
	const headers: Record<string, string> = { accept: 'application/json' }
	const forwardedFor = getHeader(event, 'x-forwarded-for')
	if (forwardedFor) {
		headers['x-forwarded-for'] = forwardedFor
	}
	if (request.accessToken) {
		headers.authorization = `Bearer ${request.accessToken}`
	}
	return await $fetch<T>(path, {
		baseURL: useRuntimeConfig(event).apiBaseUrl,
		method: request.method ?? 'GET',
		query: request.query,
		body: request.body,
		headers,
		timeout: 10_000,
		retry: 0,
	}) as T
}

// HTTP status answered by the API, or undefined when it could not be reached.
export function apiStatus(error: unknown): number | undefined {
	return (error as { response?: { status?: number } } | null)?.response?.status
}

export function apiUnavailable() {
	return createError({ statusCode: 502, statusMessage: 'API unavailable' })
}
