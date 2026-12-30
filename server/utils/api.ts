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
	// Bytes go as they are, with their `contentType`.
	body?: Record<string, unknown> | Uint8Array<ArrayBuffer>
	contentType?: string
	accessToken?: string
	// Role to act with; without it the API uses the account's default role.
	staffRole?: string
	timeoutMs?: number
}

// Calls exchange-rates-api. X-Forwarded-For is passed on untouched so the API's
// per-IP login limit sees the visitor instead of this server.
export async function callApi<T>(event: H3Event, path: string, request: ApiRequest = {}): Promise<T> {
	const headers: Record<string, string> = { accept: 'application/json' }
	const forwardedFor = getHeader(event, 'x-forwarded-for')
	if (forwardedFor) {
		headers['x-forwarded-for'] = forwardedFor
	}
	if (request.contentType) {
		headers['content-type'] = request.contentType
	}
	if (request.accessToken) {
		headers.authorization = `Bearer ${request.accessToken}`
	}
	if (request.staffRole) {
		headers['x-staff-role'] = request.staffRole
	}
	return await $fetch<T>(path, {
		baseURL: useRuntimeConfig(event).apiBaseUrl,
		method: request.method ?? 'GET',
		query: request.query,
		body: request.body,
		headers,
		timeout: request.timeoutMs ?? 10_000,
		retry: 0,
	}) as T
}

// HTTP status answered by the API, or undefined when it could not be reached.
export function apiStatus(error: unknown): number | undefined {
	return (error as { response?: { status?: number } } | null)?.response?.status
}

// Last segment of the problem `type` URI, such as `invalid-body`.
export function apiProblem(error: unknown): string | undefined {
	const type = (error as { data?: { type?: unknown } } | null)?.data?.type
	return typeof type === 'string' ? type.split('/').pop() : undefined
}

export function apiUnavailable() {
	return createError({ statusCode: 502, statusMessage: 'API unavailable' })
}
