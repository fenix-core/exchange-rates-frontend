export default defineEventHandler(async (event) => {
	setHeader(event, 'cache-control', 'no-store')
	if (!isCaptchaEnabled()) {
		return { human: true }
	}

	const body = await readBody<{ token?: unknown }>(event).catch(() => null)
	const token = typeof body?.token === 'string' ? body.token : ''
	if (!token || token.length > 4096) {
		throw createError({ statusCode: 400, statusMessage: 'Missing captcha token' })
	}

	const remoteIp = getRequestIP(event, { xForwardedFor: true })
	if (!(await verifyCaptchaToken(token, remoteIp))) {
		throw createError({ statusCode: 403, statusMessage: 'Captcha verification failed' })
	}

	await markHuman(event)
	return { human: true }
})
