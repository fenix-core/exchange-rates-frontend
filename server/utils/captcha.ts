import type { H3Event } from 'h3'

// Bot gate for the BFF. Without it `/api/rates/**` would be a free, unmetered
// mirror of the paid API, and bot traffic on ad pages risks the AdSense
// account (invalid traffic). A visitor solves the captcha once and gets a
// sealed cookie valid for HUMAN_TTL_SECONDS; the SSR pass of our own pages
// authenticates with the internal token instead.

const SESSION_NAME = 'erw-human'
const HUMAN_TTL_SECONDS = 6 * 60 * 60

interface HumanSession {
	verifiedAt?: number
}

interface SiteVerifyResponse {
	'success': boolean
	'score'?: number
	'action'?: string
	'error-codes'?: string[]
}

export const CAPTCHA_ACTION = 'rates'

export function isCaptchaEnabled(): boolean {
	const config = useRuntimeConfig()
	return Boolean(
		config.public.captchaProvider
		&& config.public.captchaSiteKey
		&& config.captchaSecretKey
		&& config.sessionPassword
		&& config.internalToken,
	)
}

function humanSession(event: H3Event) {
	return useSession<HumanSession>(event, {
		name: SESSION_NAME,
		password: useRuntimeConfig().sessionPassword,
		maxAge: HUMAN_TTL_SECONDS,
		cookie: { httpOnly: true, sameSite: 'lax', secure: !import.meta.dev },
	})
}

export async function isHuman(event: H3Event): Promise<boolean> {
	if (!isCaptchaEnabled()) {
		return true
	}
	const session = await humanSession(event)
	const verifiedAt = session.data.verifiedAt
	return verifiedAt !== undefined && Date.now() - verifiedAt < HUMAN_TTL_SECONDS * 1000
}

export async function markHuman(event: H3Event): Promise<void> {
	const session = await humanSession(event)
	await session.update({ verifiedAt: Date.now() })
}

function constantTimeEquals(left: string, right: string): boolean {
	if (left.length !== right.length) {
		return false
	}
	let difference = 0
	for (let index = 0; index < left.length; index++) {
		difference |= left.charCodeAt(index) ^ right.charCodeAt(index)
	}
	return difference === 0
}

export async function requireHumanOrInternal(event: H3Event): Promise<void> {
	if (!isCaptchaEnabled()) {
		return
	}
	const internalToken = getHeader(event, 'x-internal-token')
	if (internalToken && constantTimeEquals(internalToken, useRuntimeConfig().internalToken)) {
		return
	}
	if (await isHuman(event)) {
		return
	}
	throw createError({ statusCode: 403, statusMessage: 'Captcha required', data: { captchaRequired: true } })
}

export async function verifyCaptchaToken(token: string, remoteIp: string | undefined): Promise<boolean> {
	const config = useRuntimeConfig()
	const endpoint = config.public.captchaProvider === 'recaptcha'
		? 'https://www.google.com/recaptcha/api/siteverify'
		: 'https://challenges.cloudflare.com/turnstile/v0/siteverify'

	const form = new URLSearchParams({ secret: config.captchaSecretKey, response: token })
	if (remoteIp) {
		form.set('remoteip', remoteIp)
	}

	const result = await $fetch<SiteVerifyResponse>(endpoint, {
		method: 'POST',
		body: form,
		timeout: 8000,
	}).catch(() => null)

	if (!result?.success) {
		return false
	}
	if (config.public.captchaProvider === 'recaptcha') {
		// v3 is score based: low scores are likely bots.
		return result.action === CAPTCHA_ACTION && (result.score ?? 0) >= Number(config.recaptchaMinScore)
	}
	return true
}
