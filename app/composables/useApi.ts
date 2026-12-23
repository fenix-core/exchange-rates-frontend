import type { Action } from '~/utils/permissions'

// `$fetch` for the BFF: an expired session sends the user back to the login.
export function useApi() {
	const { user } = useAuth()
	const route = useRoute()

	return $fetch.create({
		async onResponseError({ response }) {
			if (response.status === 401) {
				user.value = null
				await navigateTo({ path: '/login', query: { redirect: route.fullPath } })
			}
		},
	})
}

export function usePermissions() {
	const { user } = useAuth()
	return { can: (action: Action) => isAllowed(action, user.value?.permissions ?? []) }
}
