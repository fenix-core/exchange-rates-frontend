// Switches the role the session works with. The API rejects a role that is not
// assigned to the account, and only then is it stored.
export default defineEventHandler(async (event) => {
	const body = await readBody<{ role?: unknown } | null>(event)
	const role = body?.role
	if (typeof role !== 'string' || !/^\w+$/.test(role)) {
		throw createError({ statusCode: 400, statusMessage: 'A role is required' })
	}
	const accessToken = await requireAccessToken(event)
	try {
		await callApi(event, '/admin/me', { accessToken, staffRole: role })
	}
	catch (error) {
		const status = apiStatus(error)
		if (status === 401) {
			await endSession(event)
			throw createError({ statusCode: 401, statusMessage: 'Session expired' })
		}
		if (status === 403) {
			throw createError({ statusCode: 403, statusMessage: 'Role not assigned' })
		}
		throw apiUnavailable()
	}
	await saveActiveRole(event, role)
	setResponseStatus(event, 204)
	return null
})
