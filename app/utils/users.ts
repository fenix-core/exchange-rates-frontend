import type { ApiKey, ApiKeyStatus, UserStatus } from '#shared/types/admin'

// `label` is a message key.
export const USER_STATUS: Record<UserStatus, { label: string, color: 'success' | 'warning' | 'error' | 'neutral' }> = {
	active: { label: 'users.active', color: 'success' },
	pending_verification: { label: 'users.pending', color: 'warning' },
	suspended: { label: 'users.suspended', color: 'warning' },
	banned: { label: 'users.banned', color: 'error' },
	deleted: { label: 'users.deleted', color: 'neutral' },
}

export const API_KEY_STATUS: Record<ApiKeyStatus, { label: string, color: 'success' | 'warning' | 'error' | 'neutral' }> = {
	active: { label: 'apiKeys.active', color: 'success' },
	suspended: { label: 'apiKeys.suspended', color: 'warning' },
	expired: { label: 'apiKeys.expired', color: 'neutral' },
	revoked: { label: 'apiKeys.revoked', color: 'neutral' },
}

// A revoked or expired key never works again, and without the current caps
// saving could replace one that is not on screen.
export function canEditKeyLimits(key: ApiKey): boolean {
	return (key.status === 'active' || key.status === 'suspended') && key.daily_quota !== undefined && key.monthly_quota !== undefined
}

// Kinds of account, unrelated to the staff roles that open this app.
export const BUSINESS_ROLES: Record<string, string> = {
	user: 'businessRole.user',
	developer: 'businessRole.developer',
	admin: 'businessRole.admin',
}

// What an account's status can change to, in the order of the buttons. A
// deleted one can only be brought back.
export function statusChanges(status: UserStatus, canDelete: boolean): UserStatus[] {
	const targets: UserStatus[] = status === 'deleted'
		? ['active']
		: ['active', 'suspended', 'banned', ...(canDelete ? ['deleted' as const] : [])]
	return targets.filter(target => target !== status && !(target === 'active' && status === 'pending_verification'))
}

// Same limits as the API, in characters rather than UTF-16 units.
export const MIN_PASSWORD = 10
export const MAX_PASSWORD = 128

export function isPasswordLength(password: string): boolean {
	const { length } = [...password]
	return length >= MIN_PASSWORD && length <= MAX_PASSWORD
}
