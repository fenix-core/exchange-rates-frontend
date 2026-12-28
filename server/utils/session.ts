import type { H3Event } from 'h3'
import type { TokenPair } from './api'
import { createSingleFlight } from './single-flight'

interface SessionData {
	accessToken?: string
	accessExpiresAt?: number
	refreshToken?: string
	// Unset until the user switches: the API then applies the default role.
	activeRole?: string
}

const MIN_PASSWORD_LENGTH = 32
// Same lifetime as the API's refresh token.
const MAX_AGE_SECONDS = 30 * 24 * 60 * 60
// Renew a little early so a token never expires on its way to the API.
const EXPIRY_MARGIN_MS = 30_000

// The API's refresh tokens are single use: presenting one twice revokes the
// whole session. Requests that still carry the old cookie get the same result.
const refreshOnce = createSingleFlight<TokenPair>(30_000)

// `__Host-` binds the cookie to this exact host, but requires HTTPS.
const cookieName = import.meta.dev ? 'management-session' : '__Host-management-session'
const cookieOptions = { httpOnly: true, secure: !import.meta.dev, sameSite: 'strict', path: '/' } as const

function openSession(event: H3Event) {
	const { sessionPassword } = useRuntimeConfig(event)
	if (sessionPassword.length < MIN_PASSWORD_LENGTH) {
		console.error(`NUXT_SESSION_PASSWORD must have at least ${MIN_PASSWORD_LENGTH} characters.`)
		throw createError({ statusCode: 500, statusMessage: 'Session not configured' })
	}
	return useSession<SessionData>(event, {
		name: cookieName,
		password: sessionPassword,
		maxAge: MAX_AGE_SECONDS,
		sessionHeader: false,
		cookie: cookieOptions,
	})
}

export async function saveTokens(event: H3Event, tokens: TokenPair) {
	const session = await openSession(event)
	await session.update({
		accessToken: tokens.access_token,
		accessExpiresAt: Date.now() + tokens.expires_in * 1000,
		refreshToken: tokens.refresh_token,
	})
}

export async function readRefreshToken(event: H3Event): Promise<string | undefined> {
	// Opening a session creates its cookie, so anonymous requests stop here.
	if (!getCookie(event, cookieName)) {
		return undefined
	}
	return (await openSession(event)).data.refreshToken
}

// Call after `requireAccessToken`, which guarantees a session.
export async function readActiveRole(event: H3Event): Promise<string | undefined> {
	return (await openSession(event)).data.activeRole
}

export async function saveActiveRole(event: H3Event, activeRole: string | undefined) {
	const session = await openSession(event)
	await session.update({ activeRole })
}

export async function endSession(event: H3Event) {
	const session = await openSession(event)
	await session.clear()
	// `clear` only empties the cookie; expire it so the browser drops it.
	deleteCookie(event, cookieName, cookieOptions)
}

// Valid access token of the current session, renewed when needed; 401 without one.
export async function requireAccessToken(event: H3Event): Promise<string> {
	const refreshToken = await readRefreshToken(event)
	if (!refreshToken) {
		throw createError({ statusCode: 401, statusMessage: 'Not signed in' })
	}
	const { data } = await openSession(event)
	if (data.accessToken && (data.accessExpiresAt ?? 0) - EXPIRY_MARGIN_MS > Date.now()) {
		return data.accessToken
	}
	try {
		const tokens = await refreshOnce(refreshToken, () =>
			callApi<TokenPair>(event, '/auth/refresh', { method: 'POST', body: { refresh_token: refreshToken } }))
		await saveTokens(event, tokens)
		return tokens.access_token
	}
	catch (error) {
		const status = apiStatus(error)
		if (status === 401 || status === 403) {
			await endSession(event)
			throw createError({ statusCode: 401, statusMessage: 'Session expired' })
		}
		throw apiUnavailable()
	}
}
