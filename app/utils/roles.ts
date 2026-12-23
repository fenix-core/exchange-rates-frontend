// Spanish texts for the API's built-in roles; other roles show the API's own.
const ROLE_TEXTS: Record<string, { name: string, description: string }> = {
	super_admin: { name: 'Superadministrador', description: 'Todos los permisos.' },
	provider_manager: { name: 'Gestor de proveedores', description: 'Catálogo, importaciones, notificaciones y tareas programadas.' },
	user_manager: { name: 'Gestor de usuarios', description: 'Cuentas y sus límites.' },
	billing_manager: { name: 'Gestor de facturación', description: 'Planes y cuotas.' },
	read_only_auditor: { name: 'Auditor', description: 'Consulta todo, sin cambiar nada.' },
}

export function roleName(code: string, fallback = code): string {
	return ROLE_TEXTS[code]?.name ?? fallback
}

export function roleDescription(code: string, fallback: string | null): string | undefined {
	return ROLE_TEXTS[code]?.description ?? fallback ?? undefined
}
