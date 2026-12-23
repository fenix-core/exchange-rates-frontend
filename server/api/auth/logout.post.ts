export default defineEventHandler(async (event) => {
	const refreshToken = await readRefreshToken(event)
	if (refreshToken) {
		try {
			await callApi(event, '/auth/logout', { method: 'POST', body: { refresh_token: refreshToken } })
		}
		catch (error) {
			// The local session ends anyway; the token expires on its own.
			console.warn('Could not revoke the session in the API.', apiStatus(error) ?? 'unreachable')
		}
		await endSession(event)
	}
	setResponseStatus(event, 204)
	return null
})
