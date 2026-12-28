<script setup lang="ts">
import type { Permission, StaffRole } from '#shared/types/admin'

// Edits what a role grants: one by one, by module or by action.
const props = defineProps<{ role: StaffRole }>()
const open = defineModel<boolean>('open', { required: true })
const emit = defineEmits<{ saved: [] }>()

const api = useApi()
const { restore } = useAuth()
const { permissionAction, permissionDescription, permissionModule, roleName } = useApiTexts()
const { saving, save } = useSave()
const { t } = useI18n()
const toast = useToast()

const { data: catalog, error, execute } = useAsyncData('permissions', async () =>
	(await api<{ data: Permission[] }>('/api/admin/permissions')).data, { immediate: false })
const codes = computed(() => (catalog.value ?? []).map(({ code }) => code))
const modules = computed(() => groupPermissions(codes.value))

const selected = ref<string[]>([])
const required = computed(() => requiredPermissions(props.role.code))
watch(open, (isOpen) => {
	if (isOpen) {
		// The notice of a previous save would cover the save button.
		toast.clear()
		selected.value = [...props.role.permissions]
		if (!catalog.value) {
			execute()
		}
	}
}, { immediate: true })

// Only actions shared by several modules are worth a shortcut.
const bulkActions = computed(() => ['read', 'write'].map(action => ({
	action,
	permissions: codes.value.filter(code => code.endsWith(`:${action}`)),
})))

function toggle(permissions: string[], checked: boolean | 'indeterminate') {
	const changed = permissions.filter(permission => !required.value.includes(permission))
	selected.value = togglePermissions(selected.value, changed, checked === true)
}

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
			<UAlert v-if="error" color="error" variant="subtle" role="alert" :description="$t('roles.catalogFailed')" />
			<div v-else-if="!catalog" class="space-y-4">
				<USkeleton v-for="card in 4" :key="card" class="h-20 rounded-xl" />
			</div>
			<div v-else class="space-y-4">
				<UAlert v-if="required.length" color="info" variant="subtle" icon="i-lucide-lock" :description="$t('roles.requiredHelp')" />
				<div class="flex flex-wrap items-center gap-x-6 gap-y-2 rounded-xl border border-default bg-elevated/50 px-4 py-3">
					<span class="text-xs font-semibold uppercase tracking-wide text-dimmed">
						{{ $t('roles.bulk') }}
					</span>
					<UCheckbox
						v-for="bulk in bulkActions"
						:key="bulk.action"
						:label="permissionAction(bulk.action)"
						:model-value="selectionState(selected, bulk.permissions)"
						@update:model-value="checked => toggle(bulk.permissions, checked)"
					/>
				</div>
				<section v-for="group in modules" :key="group.module" class="overflow-hidden rounded-xl border border-default">
					<div class="flex items-center gap-2 border-b border-default bg-elevated/50 px-4 py-2.5">
						<UCheckbox
							:model-value="selectionState(selected, group.permissions)"
							:disabled="group.permissions.every(permission => required.includes(permission))"
							:aria-label="$t('roles.wholeModule', { module: permissionModule(group.module) })"
							@update:model-value="checked => toggle(group.permissions, checked)"
						/>
						<UIcon :name="moduleIcon(group.module)" class="size-4 shrink-0 text-muted" />
						<h3 class="font-semibold text-highlighted">
							{{ permissionModule(group.module) }}
						</h3>
						<span class="text-xs text-dimmed">({{ group.permissions.length }})</span>
					</div>
					<div class="grid gap-3 p-4 sm:grid-cols-2">
						<UCheckbox
							v-for="permission in group.permissions"
							:key="permission"
							:label="permissionAction(actionOf(permission))"
							:description="permissionDescription(permission, catalog.find(({ code }) => code === permission)?.description)"
							:model-value="selected.includes(permission)"
							:disabled="required.includes(permission)"
							@update:model-value="checked => toggle([permission], checked)"
						/>
					</div>
				</section>
			</div>
		</template>
		<template #footer>
			<div class="flex w-full flex-wrap items-center justify-between gap-3">
				<p class="text-xs text-muted" aria-live="polite">
					{{ selected.length ? $t('roles.selected', { selected: selected.length, total: codes.length }) : $t('roles.selectOne') }}
				</p>
				<div class="flex gap-2">
					<UButton color="neutral" variant="ghost" @click="open = false">
						{{ $t('common.cancel') }}
					</UButton>
					<UButton icon="i-lucide-save" :loading="saving" :disabled="!catalog || !selected.length" @click="submit">
						{{ $t('common.save') }}
					</UButton>
				</div>
			</div>
		</template>
	</UModal>
</template>
