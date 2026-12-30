<script setup lang="ts">
import type { StaffRole } from '#shared/types/admin'

// Deletes a role after confirming. The API refuses while an account holds it.
const props = defineProps<{ role: StaffRole }>()

const api = useApi()
const toast = useToast()
const { t } = useI18n()
const confirming = ref(false)
const deleting = ref(false)
const errorKey = ref('')
// The list this page loaded, which the roles page shows again.
const { data: roles } = useNuxtData<StaffRole[]>('roles')

watch(confirming, () => {
	errorKey.value = ''
})

async function remove() {
	deleting.value = true
	try {
		await api(`/api/admin/roles/${props.role.code}`, { method: 'DELETE' })
		toast.add({ title: t('roles.deleted'), color: 'success' })
		confirming.value = false
		await navigateTo('/roles')
		roles.value = roles.value?.filter(({ code }) => code !== props.role.code)
	}
	catch (error) {
		errorKey.value = apiProblemCode(error) === 'conflict' ? 'roles.inUse' : 'common.saveFailed'
	}
	finally {
		deleting.value = false
	}
}
</script>

<template>
	<UButton color="error" variant="soft" icon="i-lucide-trash-2" @click="confirming = true">
		{{ $t('roles.delete') }}
	</UButton>
	<UModal v-model:open="confirming" :title="$t('roles.delete')" :description="role.name" :dismissible="!deleting">
		<template #body>
			<UAlert v-if="errorKey" color="error" variant="subtle" role="alert" :description="$t(errorKey)" />
			<template v-else>
				{{ $t('roles.deleteWarning') }}
			</template>
		</template>
		<template #footer>
			<div class="flex w-full justify-end gap-2">
				<UButton color="neutral" variant="ghost" :disabled="deleting" @click="confirming = false">
					{{ $t('common.cancel') }}
				</UButton>
				<UButton color="error" :loading="deleting" :disabled="!!errorKey" @click="remove">
					{{ $t('roles.delete') }}
				</UButton>
			</div>
		</template>
	</UModal>
</template>
