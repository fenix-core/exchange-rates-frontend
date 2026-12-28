import type { ApiMethod } from '../../utils/api'
import { adminApiPath } from '../../utils/admin-path'

const METHODS_WITH_BODY = ['POST', 'PUT']
// A webhook test waits for the receiver, up to the API's own webhook timeout.
const WEBHOOK_TEST_PATH = /^\/admin\/webhooks\/\d+\/test$/
const WEBHOOK_TEST_TIMEOUT_MS = 30_000
const METHODS = ['GET', 'DELETE', ...METHODS_WITH_BODY]

// Forwards `/api/admin/**` to the API's `/admin/**` with the session's token
// and active role.
// The API decides what each account may do.
export default defineEventHandler(async (event) => {
	const path = adminApiPath(getRouterParam(event, 'path'))
	if (!path) {
		throw createError({ statusCode: 404, statusMessage: 'Not found' })
	}
	if (!METHODS.includes(event.method)) {
		throw createError({ statusCode: 405, statusMessage: 'Method not allowed' })
	}
	const accessToken = await requireAccessToken(event)
	try {
		return await callApi<unknown>(event, path, {
			method: event.method as ApiMethod,
			query: getQuery(event),
			body: METHODS_WITH_BODY.includes(event.method) ? await readBody(event) : undefined,
			accessToken,
			staffRole: await readActiveRole(event),
			timeoutMs: WEBHOOK_TEST_PATH.test(path) ? WEBHOOK_TEST_TIMEOUT_MS : undefined,
		})
	}
	catch (error) {
		const status = apiStatus(error)
		if (status === 401) {
			await endSession(event)
			throw createError({ statusCode: 401, statusMessage: 'Session expired' })
		}
		if (status && status >= 400 && status < 500) {
			throw createError({ statusCode: status, statusMessage: 'Request rejected by the API', data: { problem: apiProblem(error) } })
		}
		throw apiUnavailable()
	}
})
