import type { H3Event } from 'h3'
import type { SessionUser } from '#shared/types/auth'

interface StaffProfile {
	permissions: string[]
	roles?: { code: string, name: string }[]
	active_role?: string
	default_role?: string
}

export async function fetchSessionUser(event: H3Event, accessToken: string, activeRole?: string): Promise<SessionUser> {
	const [profile, staff] = await Promise.all([
		callApi<{ id: string, email: string }>(event, '/me', { accessToken }),
		fetchStaffProfile(event, accessToken, activeRole),
	])
	return {
		id: profile.id,
		email: profile.email,
		permissions: staff?.permissions ?? [],
		roles: staff?.roles ?? [],
		activeRole: staff?.active_role ?? null,
		defaultRole: staff?.default_role ?? null,
	}
}

async function fetchStaffProfile(event: H3Event, accessToken: string, staffRole?: string): Promise<StaffProfile | null> {
	try {
		return (await callApi<{ data: StaffProfile }>(event, '/admin/me', { accessToken, staffRole })).data
	}
	catch (error) {
		if (apiStatus(error) !== 403) {
			throw error
		}
		if (!staffRole) {
			// The account is valid but has no staff roles.
			return null
		}
		// The active role was taken away: go back to the default one.
		await saveActiveRole(event, undefined)
		return await fetchStaffProfile(event, accessToken)
	}
}
