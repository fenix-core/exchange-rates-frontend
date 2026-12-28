// What the browser knows about the signed-in user. Tokens are never part of it.
export interface SessionUser {
	id: string
	email: string
	// Permissions of the active role (`users:read`, …); empty without staff roles.
	permissions: string[]
	// Every assigned staff role; the user works with one at a time.
	roles: { code: string, name: string }[]
	activeRole: string | null
	// The one every session starts with.
	defaultRole: string | null
}
