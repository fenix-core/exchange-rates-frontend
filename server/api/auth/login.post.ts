import type { TokenPair } from '../../utils/api'

export default defineEventHandler(async (event) => {
	const body = await readBody<{ email?: unknown, password?: unknown } | null>(event)
	const { email, password } = body ?? {}
	if (typeof email !== 'string' || typeof password !== 'string' || !email || !password) {
		throw createError({ statusCode: 400, statusMessage: 'Email and password are required' })
	}

	try {
		const tokens = await callApi<TokenPair>(event, '/auth/login', { method: 'POST', body: { email, password } })
		await saveTokens(event, tokens)
		// Every sign-in starts with the default role.
		await saveActiveRole(event, undefined)
		return await fetchSessionUser(event, tokens.access_token)
	}
	catch (error) {
		const status = apiStatus(error)
		if (status === 401 || status === 403 || status === 429) {
			throw createError({ statusCode: status, statusMessage: 'Sign-in rejected' })
		}
		if (isError(error)) {
			throw error
		}
		throw apiUnavailable()
	}
})
