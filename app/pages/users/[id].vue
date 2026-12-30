<script setup lang="ts">
import type { AdminUserDetail, StaffRole, UserStatus } from '#shared/types/admin'

definePageMeta({ action: 'users:read' })

const route = useRoute('users-id')
const api = useApi()
const { t } = useI18n()
const { formatDateTime } = useFormat()
const { user: me } = useAuth()
const { can } = usePermissions()

const url = `/api/admin/users/${route.params.id}`
const { data, error, refresh } = useAsyncData(`user-${route.params.id}`, async () => {
	const [account, roles] = await Promise.all([
		api<{ data: AdminUserDetail }>(url),
		can('roles:read') ? api<{ data: StaffRole[] }>('/api/admin/roles') : null,
	])
	return { account: account.data, roles: roles?.data ?? [] }
})
const account = computed(() => data.value?.account)
useHead({ title: () => account.value?.email ?? t('users.user') })

// The API also rejects changes to one's own status, and to a super
// administrator's by anyone else.
const isSelf = computed(() => account.value?.id === me.value?.id)
const canChangeStatus = computed(() => can('users:status') && !isSelf.value
	&& canChangeStatusOf(account.value?.staff_roles ?? [], me.value?.activeRole))

const tab = ref('roles')
const tabs = computed(() => [
	{ label: t('users.staffRoles'), value: 'roles', icon: 'i-lucide-shield' },
	...(account.value?.limits ? [{ label: t('limits.title'), value: 'limits', icon: 'i-lucide-gauge' }] : []),
])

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

			<UTabs v-model="tab" :items="tabs" :content="false" />

			<UserLimitsCard v-if="tab === 'limits' && account.limits" :user-id="account.id" :limits="account.limits" @saved="refresh()" />
			<UserRolesCard v-else :account="account" :roles="data?.roles ?? []" @saved="refresh()" />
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
