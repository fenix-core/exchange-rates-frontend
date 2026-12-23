import type { H3Event } from 'h3'
import type { SessionUser } from '#shared/types/auth'

export async function fetchSessionUser(event: H3Event, accessToken: string): Promise<SessionUser> {
	const [profile, permissions] = await Promise.all([
		callApi<{ id: string, email: string }>(event, '/me', { accessToken }),
		fetchPermissions(event, accessToken),
	])
	return { id: profile.id, email: profile.email, permissions }
}

async function fetchPermissions(event: H3Event, accessToken: string): Promise<string[]> {
	try {
		const staff = await callApi<{ data: { permissions: string[] } }>(event, '/admin/me', { accessToken })
		return staff.data.permissions
	}
	catch (error) {
		// 403: the account is valid but has no staff roles.
		if (apiStatus(error) === 403) {
			return []
		}
		throw error
	}
}
