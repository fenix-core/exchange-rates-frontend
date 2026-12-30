<script setup lang="ts">
import type { Permission, StaffRole } from '#shared/types/admin'

// Edits what a role grants: one by one, by module or all at once.
const props = defineProps<{ role: StaffRole }>()
const open = defineModel<boolean>('open', { required: true })
const emit = defineEmits<{ saved: [] }>()

const api = useApi()
const { user, restore } = useAuth()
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
// The super administrator can grant everything, even what it lacks now.
const allowed = computed(() => user.value?.activeRole === 'super_admin'
	? codes.value
	: [...user.value?.permissions ?? [], ...props.role.permissions])
const limited = computed(() => codes.value.some(code => !canGrant(code, allowed.value)))

function isLocked(permission: string): boolean {
	return required.value.includes(permission) || (!selected.value.includes(permission) && !canGrant(permission, allowed.value))
}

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

const shortcuts = computed(() => [
	{ label: t('common.all'), permissions: codes.value },
	{ label: t('roles.allRead'), permissions: codes.value.filter(code => actionOf(code) === 'read') },
])

function toggle(permissions: string[], checked: boolean | 'indeterminate') {
	const group = checked === true ? permissions.filter(permission => canGrant(permission, allowed.value)) : permissions
	selected.value = togglePermissions(selected.value, group, checked === true, required.value)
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
				<UAlert v-if="limited" color="info" variant="subtle" icon="i-lucide-lock" :description="$t('roles.limitedHelp')" />
				<div class="flex flex-wrap items-center gap-x-6 gap-y-2 rounded-xl border border-default bg-elevated/50 px-4 py-3">
					<span class="text-xs font-semibold uppercase tracking-wide text-dimmed">
						{{ $t('roles.bulk') }}
					</span>
					<UCheckbox
						v-for="shortcut in shortcuts"
						:key="shortcut.label"
						:label="shortcut.label"
						:model-value="selectionState(selected, shortcut.permissions)"
						@update:model-value="checked => toggle(shortcut.permissions, checked)"
					/>
				</div>
				<section v-for="group in modules" :key="group.module" class="overflow-hidden rounded-xl border border-default">
					<div class="flex items-center gap-2 border-b border-default bg-elevated/50 px-4 py-2.5">
						<UCheckbox
							:model-value="selectionState(selected, group.permissions)"
							:disabled="group.permissions.every(isLocked)"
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
							:disabled="isLocked(permission)"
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
