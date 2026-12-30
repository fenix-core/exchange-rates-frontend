<script setup lang="ts">
import type { StaffRole } from '#shared/types/admin'

// Edits what a role grants.
const props = defineProps<{ role: StaffRole }>()
const open = defineModel<boolean>('open', { required: true })
const emit = defineEmits<{ saved: [] }>()

const { restore } = useAuth()
const { roleName } = useApiTexts()
const { saving, save } = useSave()
const { t } = useI18n()
const toast = useToast()

const selected = ref<string[]>([])

watch(open, (isOpen) => {
	if (isOpen) {
		// The notice of a previous save would cover the save button.
		toast.clear()
		selected.value = [...props.role.permissions]
	}
}, { immediate: true })

async function submit() {
	if (await save(`/api/admin/roles/${props.role.code}/permissions`, { permissions: selected.value }, t('roles.permissionsSaved'))) {
		open.value = false
		emit('saved')
		// The change may affect the role in use: refresh the menu and buttons.
		await restore().catch(() => {})
	}
}
</script>

<template>
	<UModal
		v-model:open="open"
		:title="$t('roles.permissionsOf', { role: roleName(role.code, role.name) })"
		:description="$t('roles.permissionsHelp')"
		:ui="{ content: 'max-w-3xl' }"
	>
		<template #body>
			<PermissionPicker v-model="selected" :current="role.permissions" :required="requiredPermissions(role.code)" />
		</template>
		<template #footer>
			<div class="flex w-full flex-wrap items-center justify-between gap-3">
				<PermissionCount :selected="selected.length" />
				<div class="flex gap-2">
					<UButton color="neutral" variant="ghost" @click="open = false">
						{{ $t('common.cancel') }}
					</UButton>
					<UButton icon="i-lucide-save" :loading="saving" :disabled="!selected.length" @click="submit">
						{{ $t('common.save') }}
					</UButton>
				</div>
			</div>
		</template>
	</UModal>
</template>
