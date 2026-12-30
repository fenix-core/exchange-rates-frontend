import type { SessionUser } from '#shared/types/auth'

export function useAuth() {
	const user = useState<SessionUser | null>('session-user', () => null)

	// Loads the user of the current session; null when there is none.
	async function restore() {
		try {
			user.value = await $fetch<SessionUser>('/api/auth/me')
		}
		catch (error) {
			if ((error as { statusCode?: number }).statusCode !== 401) {
				throw error
			}
			user.value = null
		}
	}

	async function login(email: string, password: string) {
		user.value = await $fetch<SessionUser>('/api/auth/login', { method: 'POST', body: { email, password } })
	}

	async function logout() {
		await $fetch('/api/auth/logout', { method: 'POST' })
		user.value = null
	}

	async function changePassword(current: string, next: string) {
		await $fetch('/api/auth/password', { method: 'PUT', body: { current, next } })
	}

	// Reloads the app, so nothing loaded with the previous role stays on screen.
	async function switchRole(role: string) {
		await $fetch('/api/auth/role', { method: 'POST', body: { role } })
		reloadNuxtApp({ path: '/', force: true })
	}

	return { user, restore, login, logout, changePassword, switchRole }
}
