<script setup lang="ts">
const { user, switchRole } = useAuth()
const { roleName } = useApiTexts()
const toast = useToast()
const { t } = useI18n()

const items = computed(() => (user.value?.roles ?? []).map(role => ({ label: roleName(role.code, role.name), value: role.code })))
const activeLabel = computed(() => items.value.find(item => item.value === user.value?.activeRole)?.label)

const switching = ref(false)
async function change(role: string) {
	if (role === user.value?.activeRole) {
		return
	}
	switching.value = true
	try {
		await switchRole(role)
	}
	catch {
		toast.add({ title: t('nav.roleFailed'), color: 'error' })
		switching.value = false
	}
}
</script>

<template>
	<USelect
		v-if="items.length > 1"
		:model-value="user?.activeRole ?? undefined"
		:items="items"
		:loading="switching"
		:disabled="switching"
		icon="i-lucide-key-round"
		size="sm"
		class="w-full"
		:aria-label="$t('nav.activeRole')"
		@update:model-value="change"
	/>
	<p v-else-if="activeLabel" class="truncate text-xs text-muted">
		{{ activeLabel }}
	</p>
</template>
