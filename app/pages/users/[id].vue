<script setup lang="ts">
import type { AdminUserDetail, StaffRole, UserStatus } from '#shared/types/admin'

definePageMeta({ permission: 'users:read' })

const route = useRoute('users-id')
const api = useApi()
const toast = useToast()
const { user: me } = useAuth()
const { can } = usePermissions()

const url = `/api/admin/users/${route.params.id}`
const { data, error, refresh } = useAsyncData(`user-${route.params.id}`, async () => {
	const [account, roles] = await Promise.all([
		api<{ data: AdminUserDetail }>(url),
		api<{ data: StaffRole[] }>('/api/admin/roles'),
	])
	return { account: account.data, roles: roles.data }
})
const account = computed(() => data.value?.account)
useHead({ title: () => account.value?.email ?? 'Usuario' })

// The API also rejects changes to one's own status and roles.
const isSelf = computed(() => account.value?.id === me.value?.id)
const canChangeStatus = computed(() => can('users:write') && !isSelf.value)
const canChangeRoles = computed(() => can('roles:write') && !isSelf.value)

const selectedRoles = ref<string[]>([])
watch(account, (value) => {
	selectedRoles.value = [...value?.staff_roles ?? []]
}, { immediate: true })
const rolesChanged = computed(() =>
	[...selectedRoles.value].sort().join() !== [...account.value?.staff_roles ?? []].sort().join())

const saving = ref(false)
async function save(path: string, body: Record<string, unknown>, success: string) {
	saving.value = true
	try {
		await api(`${url}/${path}`, { method: 'PUT', body })
		toast.add({ title: success, color: 'success' })
		await refresh()
		return true
	}
	catch {
		toast.add({ title: 'No se pudo guardar el cambio. Intenta de nuevo.', color: 'error' })
		return false
	}
	finally {
		saving.value = false
	}
}

const STATUS_ACTIONS: { status: UserStatus, label: string, icon: string, color: 'success' | 'warning' | 'error', warning?: string }[] = [
	{ status: 'active', label: 'Reactivar', icon: 'i-lucide-circle-check', color: 'success' },
	{ status: 'suspended', label: 'Suspender', icon: 'i-lucide-circle-pause', color: 'warning', warning: 'Se cerrarán sus sesiones y sus API keys dejarán de funcionar hasta que reactives la cuenta.' },
	{ status: 'banned', label: 'Bloquear', icon: 'i-lucide-ban', color: 'error', warning: 'Se cerrarán sus sesiones y sus API keys dejarán de funcionar. Úsalo en casos de abuso.' },
]
const statusActions = computed(() => STATUS_ACTIONS.filter(action =>
	action.status !== account.value?.status
	&& !(action.status === 'active' && account.value?.status === 'pending_verification')))

const pendingAction = ref<typeof STATUS_ACTIONS[number] | null>(null)
async function changeStatus(action: typeof STATUS_ACTIONS[number]) {
	if (await save('status', { status: action.status }, 'Estado actualizado')) {
		pendingAction.value = null
	}
}

function toggleRole(code: string, checked: boolean) {
	selectedRoles.value = checked ? [...selectedRoles.value, code] : selectedRoles.value.filter(role => role !== code)
}
</script>

<template>
	<div class="space-y-5">
		<UButton to="/users" color="neutral" variant="ghost" icon="i-lucide-arrow-left" size="sm">
			Usuarios
		</UButton>

		<UAlert
			v-if="error"
			color="error"
			variant="subtle"
			role="alert"
			:description="error.statusCode === 404 ? 'Este usuario no existe.' : 'No se pudo cargar el usuario. Intenta de nuevo.'"
		/>
		<USkeleton v-else-if="!account" class="h-48 rounded-2xl" />

		<template v-else>
			<section class="rounded-2xl border border-default bg-default p-6">
				<div class="flex flex-wrap items-start justify-between gap-4">
					<div class="flex flex-wrap items-center gap-3">
						<h1 class="break-all text-2xl font-extrabold text-highlighted">
							{{ account.email }}
						</h1>
						<UserStatusBadge :status="account.status" />
						<UBadge v-if="isSelf" color="neutral" variant="outline" size="sm">
							Tu cuenta
						</UBadge>
					</div>
					<div v-if="canChangeStatus" class="flex flex-wrap gap-2">
						<UButton
							v-for="action in statusActions"
							:key="action.status"
							:color="action.color"
							variant="soft"
							:icon="action.icon"
							:disabled="saving"
							@click="action.warning ? pendingAction = action : changeStatus(action)"
						>
							{{ action.label }}
						</UButton>
					</div>
				</div>
				<dl class="mt-6 grid gap-4 text-sm sm:grid-cols-2 lg:grid-cols-4">
					<div>
						<dt class="text-xs font-semibold uppercase tracking-wide text-dimmed">
							Registro
						</dt>
						<dd>{{ formatDateTime(account.created_at) }}</dd>
					</div>
					<div>
						<dt class="text-xs font-semibold uppercase tracking-wide text-dimmed">
							Último acceso
						</dt>
						<dd>{{ formatDateTime(account.last_login_at) }}</dd>
					</div>
					<div>
						<dt class="text-xs font-semibold uppercase tracking-wide text-dimmed">
							Correo verificado
						</dt>
						<dd>{{ formatDateTime(account.email_verified_at) }}</dd>
					</div>
					<div>
						<dt class="text-xs font-semibold uppercase tracking-wide text-dimmed">
							API keys
						</dt>
						<dd>{{ account.api_keys.length }}</dd>
					</div>
				</dl>
			</section>

			<section class="overflow-hidden rounded-2xl border border-default bg-default">
				<div class="flex flex-wrap items-center justify-between gap-4 border-b border-default px-6 py-4">
					<div>
						<h2 class="font-bold text-highlighted">
							Roles de gestión
						</h2>
						<p class="text-xs text-muted">
							{{ isSelf ? 'No puedes cambiar tus propios roles.' : 'Definen qué puede ver y cambiar en este panel.' }}
						</p>
					</div>
					<UButton
						v-if="canChangeRoles"
						icon="i-lucide-save"
						:disabled="!rolesChanged"
						:loading="saving"
						@click="save('staff-roles', { roles: selectedRoles }, 'Roles actualizados')"
					>
						Guardar roles
					</UButton>
				</div>
				<ul class="divide-y divide-default">
					<li v-for="role in data?.roles" :key="role.code" class="px-6 py-4">
						<UCheckbox
							:model-value="selectedRoles.includes(role.code)"
							:label="roleName(role.code, role.name)"
							:description="roleDescription(role.code, role.description)"
							:disabled="!canChangeRoles || saving"
							@update:model-value="checked => toggleRole(role.code, checked === true)"
						/>
					</li>
				</ul>
			</section>
		</template>

		<UModal
			:open="pendingAction !== null"
			:title="`${pendingAction?.label} cuenta`"
			:description="account?.email"
			@update:open="open => { if (!open) pendingAction = null }"
		>
			<template #body>
				{{ pendingAction?.warning }}
			</template>
			<template #footer>
				<div class="flex w-full justify-end gap-2">
					<UButton color="neutral" variant="ghost" @click="pendingAction = null">
						Cancelar
					</UButton>
					<UButton v-if="pendingAction" :color="pendingAction.color" :loading="saving" @click="changeStatus(pendingAction)">
						{{ pendingAction.label }}
					</UButton>
				</div>
			</template>
		</UModal>
	</div>
</template>
