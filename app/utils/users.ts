import type { UserStatus } from '#shared/types/admin'

// `label` is a message key.
export const USER_STATUS: Record<UserStatus, { label: string, color: 'success' | 'warning' | 'error' | 'neutral' }> = {
	active: { label: 'users.active', color: 'success' },
	pending_verification: { label: 'users.pending', color: 'warning' },
	suspended: { label: 'users.suspended', color: 'warning' },
	banned: { label: 'users.banned', color: 'error' },
	deleted: { label: 'users.deleted', color: 'neutral' },
}
