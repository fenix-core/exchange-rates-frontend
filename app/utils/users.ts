import type { UserStatus } from '#shared/types/admin'

export const USER_STATUS: Record<UserStatus, { label: string, color: 'success' | 'warning' | 'error' | 'neutral' }> = {
	active: { label: 'Activo', color: 'success' },
	pending_verification: { label: 'Sin verificar', color: 'warning' },
	suspended: { label: 'Suspendido', color: 'warning' },
	banned: { label: 'Bloqueado', color: 'error' },
	deleted: { label: 'Eliminado', color: 'neutral' },
}

const dateTime = new Intl.DateTimeFormat('es-VE', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'America/Caracas' })

export function formatDateTime(value: string | null | undefined): string {
	return value ? dateTime.format(new Date(value)) : '—'
}
