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
	imports: { label: 'roles.moduleImports', icon: 'i-lucide-file-up' },
	users: { label: 'roles.moduleUsers', icon: 'i-lucide-users' },
	roles: { label: 'roles.moduleRoles', icon: 'i-lucide-shield' },
	billing: { label: 'roles.moduleBilling', icon: 'i-lucide-credit-card' },
	scheduler: { label: 'roles.moduleScheduler', icon: 'i-lucide-calendar-clock' },
	audit: { label: 'roles.moduleAudit', icon: 'i-lucide-history' },
}

export const PERMISSION_ACTIONS: Record<string, string> = {
	read: 'roles.actionRead',
	write: 'roles.actionWrite',
	operate: 'roles.actionOperate',
}

export const PERMISSION_DESCRIPTIONS: Record<string, string> = {
	'providers:read': 'roles.providersRead',
	'providers:write': 'roles.providersWrite',
	'imports:write': 'roles.importsWrite',
	'users:read': 'roles.usersRead',
	'users:write': 'roles.usersWrite',
	'roles:write': 'roles.rolesWrite',
	'billing:read': 'roles.billingRead',
	'billing:write': 'roles.billingWrite',
	'scheduler:operate': 'roles.schedulerOperate',
	'audit:read': 'roles.auditRead',
}

// Same rules as the API: this role is edited only while acting with it, and it
// always keeps what it needs to grant itself the rest back.
const SUPER_ADMIN = 'super_admin'

export function canEditRole(role: string, activeRole: string | null | undefined): boolean {
	return role !== SUPER_ADMIN || activeRole === SUPER_ADMIN
}

export function requiredPermissions(role: string): string[] {
	return role === SUPER_ADMIN ? ['users:read', 'roles:write'] : []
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
		modules.set(module, [...modules.get(module) ?? [], permission])
	}
	return [...modules].map(([module, grouped]) => ({ module, permissions: grouped }))
}

// State of the checkbox that stands for a group of permissions.
export function selectionState(selected: string[], group: string[]): boolean | 'indeterminate' {
	const count = group.filter(permission => selected.includes(permission)).length
	return count === 0 ? false : count === group.length || 'indeterminate'
}

export function togglePermissions(selected: string[], group: string[], checked: boolean): string[] {
	return checked ? [...new Set([...selected, ...group])] : selected.filter(permission => !group.includes(permission))
}
