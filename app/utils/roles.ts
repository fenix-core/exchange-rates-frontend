// Message keys for the API's built-in roles; other roles show the API's own texts.
export const ROLE_TEXTS: Record<string, { name: string, description: string }> = {
	super_admin: { name: 'roles.superAdmin', description: 'roles.superAdminText' },
	provider_manager: { name: 'roles.providerManager', description: 'roles.providerManagerText' },
	user_manager: { name: 'roles.userManager', description: 'roles.userManagerText' },
	billing_manager: { name: 'roles.billingManager', description: 'roles.billingManagerText' },
	read_only_auditor: { name: 'roles.auditor', description: 'roles.auditorText' },
}

// Default role after changing the assigned ones: the current one while it is
// still assigned, else the first.
export function keepDefaultRole(assigned: string[], current: string | null): string | null {
	return current && assigned.includes(current) ? current : assigned[0] ?? null
}
