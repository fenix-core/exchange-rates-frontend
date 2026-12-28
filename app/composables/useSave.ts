// Sends a change to the API and reports the result with a toast.
export function useSave() {
	const api = useApi()
	const toast = useToast()
	const { t } = useI18n()
	const saving = ref(false)

	async function save(url: string, body: Record<string, unknown> | undefined, success: string, method: 'PUT' | 'DELETE' = 'PUT'): Promise<boolean> {
		saving.value = true
		try {
			await api(url, { method, body })
			toast.add({ title: success, color: 'success' })
			return true
		}
		catch {
			toast.add({ title: t('common.saveFailed'), color: 'error' })
			return false
		}
		finally {
			saving.value = false
		}
	}

	return { saving, save }
}
