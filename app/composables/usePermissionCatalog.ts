import type { Permission } from '#shared/types/admin'

// Every permission a role can grant, loaded once when first needed.
export function usePermissionCatalog() {
	const api = useApi()
	const { data: catalog, error, execute } = useAsyncData('permissions', async () =>
		(await api<{ data: Permission[] }>('/api/admin/permissions')).data, { immediate: false })

	return {
		catalog,
		codes: computed(() => (catalog.value ?? []).map(({ code }) => code)),
		error,
		load: async () => {
			if (!catalog.value) {
				await execute()
			}
		},
	}
}
