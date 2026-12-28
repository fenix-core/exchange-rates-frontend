// One entry per thing an account can do in the app, and the API permission it
// needs today. The API is still coarser (several actions share a permission):
// when it splits one, change only the value here.
export const ACTION_PERMISSIONS = {
	'users:read': 'users:read',
	'users:status': 'users:write',
	'users:limits': 'users:write',
	'users:roles': 'roles:write',
	'roles:read': 'users:read',
	'roles:permissions': 'roles:write',
	'plans:read': 'billing:read',
	'plans:write': 'billing:write',
	'webhooks:read': 'providers:read',
	'webhooks:create': 'providers:write',
	'webhooks:test': 'providers:write',
	'webhooks:deactivate': 'providers:write',
	'notifications:read': 'providers:read',
	'notifications:write': 'providers:write',
} as const

export type Action = keyof typeof ACTION_PERMISSIONS

export function isAllowed(action: Action, permissions: string[]): boolean {
	return permissions.includes(ACTION_PERMISSIONS[action])
}
