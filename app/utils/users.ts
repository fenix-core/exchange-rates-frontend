import type { UserStatus } from '#shared/types/admin'

// `label` is a message key.
export const USER_STATUS: Record<UserStatus, { label: string, color: 'success' | 'warning' | 'error' | 'neutral' }> = {
	active: { label: 'users.active', color: 'success' },
	pending_verification: { label: 'users.pending', color: 'warning' },
	suspended: { label: 'users.suspended', color: 'warning' },
	banned: { label: 'users.banned', color: 'error' },
	deleted: { label: 'users.deleted', color: 'neutral' },
}

// Same limits as the API, in characters rather than UTF-16 units.
export const MIN_PASSWORD = 10
export const MAX_PASSWORD = 128

export function isPasswordLength(password: string): boolean {
	const { length } = [...password]
	return length >= MIN_PASSWORD && length <= MAX_PASSWORD
}
