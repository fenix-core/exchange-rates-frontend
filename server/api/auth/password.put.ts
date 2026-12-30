import type { TokenPair } from '../../utils/api'

// The API ends every session of the account and returns the tokens of a new
// one, which replaces the current one here; the active role stays.
export default defineEventHandler(async (event) => {
	const body = await readBody<{ current?: unknown, next?: unknown } | null>(event)
	const { current, next } = body ?? {}
	if (typeof current !== 'string' || typeof next !== 'string' || !current || !next) {
		throw createError({ statusCode: 400, statusMessage: 'Both passwords are required' })
	}
	const accessToken = await requireAccessToken(event)
	try {
		await saveTokens(event, await callApi<TokenPair>(event, '/me/password', {
			method: 'PUT',
			body: { current_password: current, new_password: next },
			accessToken,
		}))
	}
	catch (error) {
		const status = apiStatus(error)
		if (status === 401 || status === 403) {
			await endSession(event)
			throw createError({ statusCode: 401, statusMessage: 'Session expired' })
		}
		if (status === 400 || status === 429) {
			throw createError({ statusCode: status, statusMessage: 'Password rejected', data: { problem: apiProblem(error) } })
		}
		throw apiUnavailable()
	}
	setResponseStatus(event, 204)
	return null
})
