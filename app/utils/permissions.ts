// One entry per thing an account can do in the app, and the API permission it
// needs: each action has its own.
export const ACTION_PERMISSIONS = {
	'users:read': 'users:read',
	'users:create': 'users:create',
	'users:status': 'users:status',
	'users:delete': 'users:delete',
	'users:business_role': 'users:role',
	'users:limits': 'users:limits',
	'users:key_limits': 'users:key_limits',
	'users:roles': 'roles:assign',
	'roles:read': 'roles:read',
	'roles:create': 'roles:create',
	'roles:update': 'roles:update',
	'roles:delete': 'roles:delete',
	'roles:permissions': 'roles:permissions',
	'plans:read': 'billing:read',
	'plans:write': 'billing:write',
	'webhooks:read': 'webhooks:read',
	'webhooks:create': 'webhooks:create',
	'webhooks:test': 'webhooks:test',
	'webhooks:deactivate': 'webhooks:delete',
	'notifications:read': 'notifications:read',
	'notifications:write': 'notifications:write',
	'imports:read': 'imports:read',
	'imports:create': 'imports:write',
} as const

export type Action = keyof typeof ACTION_PERMISSIONS

export function isAllowed(action: Action, permissions: string[]): boolean {
	return permissions.includes(ACTION_PERMISSIONS[action])
}
