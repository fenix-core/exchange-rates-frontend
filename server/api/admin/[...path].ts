import type { H3Event } from 'h3'
import type { ApiMethod } from '../../utils/api'
import { adminApiPath } from '../../utils/admin-path'
import { isUploadPath, uploadRejection } from '../../utils/upload'

const METHODS_WITH_BODY = ['POST', 'PUT']
// A webhook test waits for the receiver, up to the API's own webhook timeout.
const WEBHOOK_TEST_PATH = /^\/admin\/webhooks\/\d+\/test$/
const WEBHOOK_TEST_TIMEOUT_MS = 30_000
// The API reads the whole file before answering, or downloads it from the
// source, which may take several requests.
const IMPORT_PATH = /^\/admin\/providers\/[\w-]+\/(?:import|history-files(?:\/import)?)$/
const IMPORT_TIMEOUT_MS = 90_000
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
	const isUpload = isUploadPath(event.method, path)
	const contentType = getHeader(event, 'content-type')
	const rejection = isUpload ? uploadRejection(contentType, getHeader(event, 'content-length')) : null
	if (rejection) {
		throw createError({ statusCode: rejection, statusMessage: 'Upload rejected' })
	}
	try {
		return await callApi<unknown>(event, path, {
			method: event.method as ApiMethod,
			query: getQuery(event),
			body: isUpload ? await readUpload(event) : METHODS_WITH_BODY.includes(event.method) ? await readBody(event) : undefined,
			contentType: isUpload ? contentType : undefined,
			accessToken,
			staffRole: await readActiveRole(event),
			timeoutMs: WEBHOOK_TEST_PATH.test(path) ? WEBHOOK_TEST_TIMEOUT_MS : IMPORT_PATH.test(path) ? IMPORT_TIMEOUT_MS : undefined,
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

async function readUpload(event: H3Event): Promise<Uint8Array<ArrayBuffer>> {
	return new Uint8Array(await readRawBody(event, false) ?? [])
}
