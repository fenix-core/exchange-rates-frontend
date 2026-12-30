<script setup lang="ts">
// Kind of account, with a button to change it.
const props = defineProps<{ userId: string, role: string }>()
const emit = defineEmits<{ saved: [] }>()

const { t } = useI18n()
const { can } = usePermissions()
const { saving, save } = useSave()

const nameOf = (role: string) => (BUSINESS_ROLES[role] ? t(BUSINESS_ROLES[role]) : role)
const items = computed(() => Object.keys(BUSINESS_ROLES).map(role => ({ label: nameOf(role), value: role })))

const open = ref(false)
const selected = ref('')
function edit() {
	selected.value = props.role
	open.value = true
}

async function submit() {
	if (await save(`/api/admin/users/${props.userId}/role`, { role: selected.value }, t('businessRole.saved'))) {
		open.value = false
		emit('saved')
	}
}
</script>

<template>
	<div class="flex items-center gap-1">
		{{ nameOf(role) }}
		<UButton v-if="can('users:business_role')" color="neutral" variant="ghost" icon="i-lucide-pencil" size="xs" :aria-label="$t('businessRole.edit')" :title="$t('businessRole.edit')" @click="edit" />
		<UModal v-model:open="open" :title="$t('businessRole.edit')" :description="$t('businessRole.help')">
			<template #body>
				<USelect v-model="selected" :items="items" :aria-label="$t('businessRole.title')" class="w-full" />
			</template>
			<template #footer>
				<div class="flex w-full justify-end gap-2">
					<UButton color="neutral" variant="ghost" @click="open = false">
						{{ $t('common.cancel') }}
					</UButton>
					<UButton :loading="saving" :disabled="selected === role" @click="submit">
						{{ $t('common.save') }}
					</UButton>
				</div>
			</template>
		</UModal>
	</div>
</template>
