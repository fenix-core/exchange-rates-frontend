// What the browser knows about the signed-in user. Tokens are never part of it.
export interface SessionUser {
	id: string
	email: string
	// Staff permissions (`users:read`, …); empty for accounts without staff roles.
	permissions: string[]
}
