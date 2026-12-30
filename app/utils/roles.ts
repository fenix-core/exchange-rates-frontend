// Message keys for the API's built-in roles; other roles show the API's own texts.
export const ROLE_TEXTS: Record<string, { name: string, description: string }> = {
	super_admin: { name: 'roles.superAdmin', description: 'roles.superAdminText' },
	provider_manager: { name: 'roles.providerManager', description: 'roles.providerManagerText' },
	user_manager: { name: 'roles.userManager', description: 'roles.userManagerText' },
	billing_manager: { name: 'roles.billingManager', description: 'roles.billingManagerText' },
	read_only_auditor: { name: 'roles.auditor', description: 'roles.auditorText' },
}

// Message keys of the API's permissions, `module:action`; unknown ones show their code.
export const PERMISSION_MODULES: Record<string, { label: string, icon: string }> = {
	providers: { label: 'roles.moduleProviders', icon: 'i-lucide-landmark' },
	notifications: { label: 'roles.moduleNotifications', icon: 'i-lucide-radio-tower' },
	webhooks: { label: 'roles.moduleWebhooks', icon: 'i-lucide-webhook' },
	imports: { label: 'roles.moduleImports', icon: 'i-lucide-file-up' },
	users: { label: 'roles.moduleUsers', icon: 'i-lucide-users' },
	roles: { label: 'roles.moduleRoles', icon: 'i-lucide-shield' },
	billing: { label: 'roles.moduleBilling', icon: 'i-lucide-credit-card' },
}

export const PERMISSION_ACTIONS: Record<string, string> = {
	read: 'roles.actionRead',
	write: 'roles.actionWrite',
	create: 'roles.actionCreate',
	test: 'roles.actionTest',
	update: 'roles.actionUpdate',
	delete: 'roles.actionDelete',
	status: 'roles.actionStatus',
	role: 'roles.actionRole',
	limits: 'roles.actionLimits',
	key_limits: 'roles.actionKeyLimits',
	assign: 'roles.actionAssign',
	permissions: 'roles.actionPermissions',
}

export const PERMISSION_DESCRIPTIONS: Record<string, string> = {
	'providers:read': 'roles.providersRead',
	'providers:write': 'roles.providersWrite',
	'notifications:read': 'roles.notificationsRead',
	'notifications:write': 'roles.notificationsWrite',
	'webhooks:read': 'roles.webhooksRead',
	'webhooks:create': 'roles.webhooksCreate',
	'webhooks:test': 'roles.webhooksTest',
	'webhooks:delete': 'roles.webhooksDelete',
	'imports:read': 'roles.importsRead',
	'imports:write': 'roles.importsWrite',
	'users:read': 'roles.usersRead',
	'users:create': 'roles.usersCreate',
	'users:status': 'roles.usersStatus',
	'users:delete': 'roles.usersDelete',
	'users:role': 'roles.usersRole',
	'users:limits': 'roles.usersLimits',
	'users:key_limits': 'roles.usersKeyLimits',
	'roles:read': 'roles.rolesRead',
	'roles:assign': 'roles.rolesAssign',
	'roles:permissions': 'roles.rolesPermissions',
	'roles:create': 'roles.rolesCreate',
	'roles:update': 'roles.rolesUpdate',
	'roles:delete': 'roles.rolesDelete',
	'billing:read': 'roles.billingRead',
	'billing:write': 'roles.billingWrite',
}

// Same rules as the API: this role is edited only while acting with it, and it
// always keeps what it needs to grant itself the rest back.
const SUPER_ADMIN = 'super_admin'

export function canEditRole(role: string, activeRole: string | null | undefined): boolean {
	return role !== SUPER_ADMIN || activeRole === SUPER_ADMIN
}

// Same rules as the API: one's own roles are changed only while acting with this
// role, and only then can it be given or taken away, never from oneself.
export function canAssignOwnRoles(activeRole: string | null | undefined): boolean {
	return activeRole === SUPER_ADMIN
}

export function canGiveRole(role: string, activeRole: string | null | undefined): boolean {
	return role !== SUPER_ADMIN || activeRole === SUPER_ADMIN
}

// The same goes for suspending or banning an account that holds it.
export function canChangeStatusOf(staffRoles: string[], activeRole: string | null | undefined): boolean {
	return staffRoles.every(role => canGiveRole(role, activeRole))
}

// Same rule as the API: except the super administrator, nobody gives a role
// that grants more than their own.
export function canAssignRole(role: { code: string, permissions: string[] }, activeRole: string | null | undefined, permissions: string[]): boolean {
	return activeRole === SUPER_ADMIN || (canGiveRole(role.code, activeRole) && role.permissions.every(permission => permissions.includes(permission)))
}

export function canRemoveRole(role: string, isSelf: boolean, activeRole: string | null | undefined): boolean {
	return canGiveRole(role, activeRole) && !(isSelf && role === SUPER_ADMIN)
}

// Same limits as the API.
export const MAX_ROLE_NAME = 60
export const MAX_ROLE_DESCRIPTION = 200

// Whether one of the names shown reads the same, whatever the case.
export function isNameTaken(name: string, names: string[]): boolean {
	const wanted = name.trim().toLowerCase()
	return names.some(taken => taken.toLowerCase() === wanted)
}

export function requiredPermissions(role: string): string[] {
	return role === SUPER_ADMIN ? ['users:read', 'roles:read', 'roles:assign', 'roles:permissions'] : []
}

export function moduleIcon(module: string): string {
	return PERMISSION_MODULES[module]?.icon ?? 'i-lucide-key-round'
}

export function actionOf(permission: string): string {
	return permission.slice(permission.indexOf(':') + 1)
}

export function groupPermissions(permissions: string[]): { module: string, permissions: string[] }[] {
	const modules = new Map<string, string[]>()
	for (const permission of permissions) {
		const [module = permission] = permission.split(':')
		const grouped = modules.get(module) ?? []
		// Viewing goes first: the other actions need it.
		modules.set(module, actionOf(permission) === 'read' ? [permission, ...grouped] : [...grouped, permission])
	}
	return [...modules].map(([module, grouped]) => ({ module, permissions: grouped }))
}

// State of the checkbox that stands for a group of permissions.
export function selectionState(selected: string[], group: string[]): boolean | 'indeterminate' {
	const count = group.filter(permission => selected.includes(permission)).length
	return count === 0 ? false : count === group.length || 'indeterminate'
}

// What else the app needs for an action, besides viewing its own module: the
// screen where it is done belongs to another one.
const ALSO_NEEDS: Record<string, string[]> = {
	'roles:assign': ['users:read'],
	'users:limits': ['billing:read'],
	'users:delete': ['users:status'],
}

function needs(permission: string): string[] {
	const view = `${permission.slice(0, permission.indexOf(':'))}:read`
	return [...(permission === view ? [] : [view]), ...ALSO_NEEDS[permission] ?? []]
}

// Same rule as the API: only what the editor has, or the role already had, can
// be granted (`allowed`), and what the action needs along with it.
export function canGrant(permission: string, allowed: string[]): boolean {
	return allowed.includes(permission) && needs(permission).every(needed => canGrant(needed, allowed))
}

// Checking an action also checks what it needs to be usable; unchecking
// something also unchecks what depends on it. `fixed` ones never change.
export function togglePermissions(selected: string[], group: string[], checked: boolean, fixed: string[] = []): string[] {
	const changed = new Set(group)
	if (checked) {
		changed.forEach(permission => needs(permission).forEach(needed => changed.add(needed)))
		return [...new Set([...selected, ...changed])]
	}
	fixed.forEach(permission => changed.delete(permission))
	let size: number
	do {
		size = changed.size
		selected.filter(permission => !fixed.includes(permission) && needs(permission).some(needed => changed.has(needed)))
			.forEach(permission => changed.add(permission))
	} while (changed.size > size)
	return selected.filter(permission => !changed.has(permission))
}
