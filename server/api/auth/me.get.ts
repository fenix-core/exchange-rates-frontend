export default defineEventHandler(async (event) => {
	const accessToken = await requireAccessToken(event)
	try {
		return await fetchSessionUser(event, accessToken, await readActiveRole(event))
	}
	catch (error) {
		// Suspended account or rotated signing key: the session is no longer valid.
		if (apiStatus(error) === 401 || apiStatus(error) === 403) {
			await endSession(event)
			throw createError({ statusCode: 401, statusMessage: 'Session expired' })
		}
		throw apiUnavailable()
	}
})
