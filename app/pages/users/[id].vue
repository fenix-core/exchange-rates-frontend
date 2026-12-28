<script setup lang="ts">
import type { AdminUserDetail, StaffRole, UserStatus } from '#shared/types/admin'

definePageMeta({ action: 'users:read' })

const route = useRoute('users-id')
const api = useApi()
const { t } = useI18n()
const { formatDateTime } = useFormat()
const { roleName, roleDescription } = useApiTexts()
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
useHead({ title: () => account.value?.email ?? t('users.user') })

// The API also rejects changes to one's own status and roles.
const isSelf = computed(() => account.value?.id === me.value?.id)
const canChangeStatus = computed(() => can('users:status') && !isSelf.value)
const canChangeRoles = computed(() => can('users:roles') && !isSelf.value)

const selectedRoles = ref<string[]>([])
const defaultRole = ref<string | null>(null)
watch(account, (value) => {
	selectedRoles.value = [...value?.staff_roles ?? []]
	defaultRole.value = value?.default_role ?? null
}, { immediate: true })
const rolesChanged = computed(() =>
	[...selectedRoles.value].sort().join() !== [...account.value?.staff_roles ?? []].sort().join()
	|| defaultRole.value !== (account.value?.default_role ?? null))

const { saving, save: saveChange } = useSave()
async function save(path: string, body: Record<string, unknown>, success: string) {
	const saved = await saveChange(`${url}/${path}`, body, success)
	if (saved) {
		await refresh()
	}
	return saved
}

// `label` and `warning` are message keys.
const STATUS_ACTIONS: { status: UserStatus, label: string, icon: string, color: 'success' | 'warning' | 'error', warning?: string }[] = [
	{ status: 'active', label: 'users.reactivate', icon: 'i-lucide-circle-check', color: 'success' },
	{ status: 'suspended', label: 'users.suspend', icon: 'i-lucide-circle-pause', color: 'warning', warning: 'users.suspendWarning' },
	{ status: 'banned', label: 'users.ban', icon: 'i-lucide-ban', color: 'error', warning: 'users.banWarning' },
]
const statusActions = computed(() => STATUS_ACTIONS.filter(action =>
	action.status !== account.value?.status
	&& !(action.status === 'active' && account.value?.status === 'pending_verification')))

const pendingAction = ref<typeof STATUS_ACTIONS[number] | null>(null)
async function changeStatus(action: typeof STATUS_ACTIONS[number]) {
	if (await save('status', { status: action.status }, t('users.statusSaved'))) {
		pendingAction.value = null
	}
}

function toggleRole(code: string, checked: boolean) {
	selectedRoles.value = checked ? [...selectedRoles.value, code] : selectedRoles.value.filter(role => role !== code)
	defaultRole.value = keepDefaultRole(selectedRoles.value, defaultRole.value)
}
</script>

<template>
	<div class="space-y-5">
		<UButton to="/users" color="neutral" variant="ghost" icon="i-lucide-arrow-left" size="sm">
			{{ $t('nav.users') }}
		</UButton>

		<UAlert
			v-if="error"
			color="error"
			variant="subtle"
			role="alert"
			:description="$t(error.statusCode === 404 ? 'users.notFound' : 'users.userFailed')"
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
							{{ $t('users.self') }}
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
							{{ $t(action.label) }}
						</UButton>
					</div>
				</div>
				<dl class="mt-6 grid gap-4 text-sm sm:grid-cols-2 lg:grid-cols-4">
					<div>
						<dt class="text-xs font-semibold uppercase tracking-wide text-dimmed">
							{{ $t('users.created') }}
						</dt>
						<dd>{{ formatDateTime(account.created_at) }}</dd>
					</div>
					<div>
						<dt class="text-xs font-semibold uppercase tracking-wide text-dimmed">
							{{ $t('users.lastLogin') }}
						</dt>
						<dd>{{ formatDateTime(account.last_login_at) }}</dd>
					</div>
					<div>
						<dt class="text-xs font-semibold uppercase tracking-wide text-dimmed">
							{{ $t('users.emailVerified') }}
						</dt>
						<dd>{{ formatDateTime(account.email_verified_at) }}</dd>
					</div>
					<div>
						<dt class="text-xs font-semibold uppercase tracking-wide text-dimmed">
							{{ $t('users.apiKeys') }}
						</dt>
						<dd>{{ account.api_keys.length }}</dd>
					</div>
				</dl>
			</section>

			<UserLimitsCard v-if="account.limits" :user-id="account.id" :limits="account.limits" @saved="refresh()" />

			<section class="overflow-hidden rounded-2xl border border-default bg-default">
				<div class="flex flex-wrap items-center justify-between gap-4 border-b border-default px-6 py-4">
					<div>
						<h2 class="font-bold text-highlighted">
							{{ $t('users.staffRoles') }}
						</h2>
						<p class="text-xs text-muted">
							{{ $t(isSelf ? 'users.ownRoles' : 'users.rolesHelp') }}
						</p>
					</div>
					<UButton
						v-if="canChangeRoles"
						icon="i-lucide-save"
						:disabled="!rolesChanged"
						:loading="saving"
						@click="save('staff-roles', { roles: selectedRoles, default_role: defaultRole }, $t('users.rolesSaved'))"
					>
						{{ $t('users.saveRoles') }}
					</UButton>
				</div>
				<ul class="divide-y divide-default">
					<li v-for="role in data?.roles" :key="role.code" class="flex flex-wrap items-center justify-between gap-3 px-6 py-4">
						<USwitch
							:model-value="selectedRoles.includes(role.code)"
							:label="roleName(role.code, role.name)"
							:description="roleDescription(role.code, role.description)"
							:disabled="!canChangeRoles || saving"
							@update:model-value="checked => toggleRole(role.code, checked)"
						/>
						<UBadge v-if="defaultRole === role.code" color="primary" variant="subtle" icon="i-lucide-star">
							{{ $t('users.defaultRole') }}
						</UBadge>
						<UButton
							v-else-if="canChangeRoles && selectedRoles.includes(role.code)"
							color="neutral"
							variant="ghost"
							size="xs"
							icon="i-lucide-star"
							:disabled="saving"
							:aria-label="$t('users.makeRoleDefault', { role: roleName(role.code, role.name) })"
							@click="defaultRole = role.code"
						>
							{{ $t('users.makeDefault') }}
						</UButton>
					</li>
				</ul>
			</section>
		</template>

		<UModal
			:open="pendingAction !== null"
			:title="pendingAction ? $t('users.confirm', { action: $t(pendingAction.label) }) : undefined"
			:description="account?.email"
			@update:open="open => { if (!open) pendingAction = null }"
		>
			<template #body>
				{{ pendingAction?.warning && $t(pendingAction.warning) }}
			</template>
			<template #footer>
				<div class="flex w-full justify-end gap-2">
					<UButton color="neutral" variant="ghost" @click="pendingAction = null">
						{{ $t('common.cancel') }}
					</UButton>
					<UButton v-if="pendingAction" :color="pendingAction.color" :loading="saving" @click="changeStatus(pendingAction)">
						{{ $t(pendingAction.label) }}
					</UButton>
				</div>
			</template>
		</UModal>
	</div>
</template>
