<script setup lang="ts">
import type { AdminUser, Page, StaffRole, UserStatus } from '#shared/types/admin'

definePageMeta({ action: 'users:read' })
const { t } = useI18n()
useHead({ title: () => t('nav.users') })

const PAGE_SIZE = 25
const SEARCH_DELAY_MS = 300
const ALL = 'all'

const { formatDateTime } = useFormat()
const { roleName } = useApiTexts()
const { can } = usePermissions()
const api = useApi()
const search = ref('')
const status = ref<UserStatus | typeof ALL>(ALL)
const role = ref<string>(ALL)
const page = ref(1)
const creating = ref(false)
const email = ref('')

const statusItems = computed(() => [
	{ label: t('users.allStatuses'), value: ALL as typeof ALL },
	...Object.entries(USER_STATUS).map(([value, { label }]) => ({ label: t(label), value: value as UserStatus })),
])

const { data: roles } = useAsyncData('roles', async () =>
	can('roles:read') ? (await api<{ data: StaffRole[] }>('/api/admin/roles')).data : [])
const roleItems = computed(() => [
	{ label: t('users.allRoles'), value: ALL as string },
	...(roles.value ?? []).map(({ code, name }) => ({ label: roleName(code, name), value: code })),
])

let searchTimer: ReturnType<typeof setTimeout> | undefined
watch(search, (value) => {
	clearTimeout(searchTimer)
	searchTimer = setTimeout(() => {
		email.value = value.trim()
		page.value = 1
	}, SEARCH_DELAY_MS)
})
watch([status, role], () => {
	page.value = 1
})
onBeforeUnmount(() => clearTimeout(searchTimer))

const { data: users, status: loadStatus, error, refresh } = useAsyncData('users', () => api<Page<AdminUser>>('/api/admin/users', {
	query: {
		email: email.value || undefined,
		status: status.value === ALL ? undefined : status.value,
		role: role.value === ALL ? undefined : role.value,
		skip: (page.value - 1) * PAGE_SIZE,
		limit: PAGE_SIZE,
	},
}), { watch: [email, status, role, page] })

const loading = computed(() => loadStatus.value === 'pending')
const total = computed(() => users.value?.meta.total ?? 0)
</script>

<template>
	<div class="space-y-5">
		<PageHeader :title="$t('nav.users')" :description="$t('users.description')">
			<UButton color="neutral" variant="ghost" icon="i-lucide-refresh-cw" :loading="loading" @click="refresh()">
				{{ $t('common.refresh') }}
			</UButton>
			<UButton v-if="can('users:create')" icon="i-lucide-user-plus" @click="creating = true">
				{{ $t('userForm.title') }}
			</UButton>
		</PageHeader>
		<UserForm v-model:open="creating" />

		<div class="flex flex-wrap gap-3 rounded-2xl border border-default bg-default p-4">
			<UInput v-model="search" icon="i-lucide-search" :placeholder="$t('users.searchPlaceholder')" :aria-label="$t('users.search')" class="w-full sm:max-w-md" />
			<USelect v-model="status" :items="statusItems" :aria-label="$t('common.status')" class="w-full sm:w-52" />
			<USelect v-if="can('roles:read')" v-model="role" :items="roleItems" icon="i-lucide-shield" :aria-label="$t('roles.role')" class="w-full sm:w-60" />
		</div>

		<UAlert v-if="error" color="error" variant="subtle" role="alert" :description="$t('users.loadFailed')" />

		<div v-else class="overflow-hidden rounded-2xl border border-default bg-default">
			<!-- Small screens: one tappable card per user instead of a wide table. -->
			<ul class="divide-y divide-default text-sm xl:hidden" :aria-busy="loading">
				<template v-if="!users">
					<li v-for="row in 6" :key="row" class="px-5 py-4">
						<USkeleton class="h-10 w-full" />
					</li>
				</template>
				<li v-else-if="!users.data.length" class="px-5 py-12 text-center text-muted">
					<UIcon name="i-lucide-users" class="mx-auto mb-2 block size-8 text-dimmed" />
					{{ $t('users.empty') }}
				</li>
				<li v-for="account in users?.data" v-else :key="account.id" :class="{ 'opacity-60': loading }">
					<NuxtLink :to="`/users/${account.id}`" class="flex items-center gap-3 px-5 py-4 hover:bg-elevated/50">
						<div class="min-w-0 flex-1 space-y-1">
							<p class="break-all font-medium text-highlighted">
								{{ account.email }}
							</p>
							<div class="flex flex-wrap gap-1">
								<UserStatusBadge :status="account.status" />
								<RoleBadges v-if="account.staff_roles.length" :roles="account.staff_roles" :default-role="account.default_role" :catalog="roles" />
							</div>
							<p class="text-xs text-muted">
								{{ $t('users.summary', { plan: account.plan ?? '—', date: formatDateTime(account.last_login_at) }) }}
							</p>
						</div>
						<UIcon name="i-lucide-chevron-right" class="size-5 shrink-0 text-dimmed" />
					</NuxtLink>
				</li>
			</ul>
			<div class="hidden overflow-x-auto xl:block" :aria-busy="loading">
				<table class="w-full text-sm">
					<thead class="border-b border-default text-left text-xs uppercase tracking-wide text-dimmed">
						<tr>
							<th class="px-5 py-3 font-semibold">
								{{ $t('users.user') }}
							</th>
							<th class="px-5 py-3 font-semibold">
								{{ $t('limits.plan') }}
							</th>
							<th class="px-5 py-3 font-semibold">
								{{ $t('users.staffRoles') }}
							</th>
							<th class="px-5 py-3 font-semibold">
								{{ $t('common.status') }}
							</th>
							<th class="px-5 py-3 font-semibold">
								{{ $t('users.lastLogin') }}
							</th>
							<th class="px-5 py-3 text-right font-semibold">
								{{ $t('common.actions') }}
							</th>
						</tr>
					</thead>
					<tbody class="divide-y divide-default">
						<template v-if="!users">
							<tr v-for="row in 6" :key="row">
								<td v-for="column in 6" :key="column" class="px-5 py-4">
									<USkeleton class="h-4 w-24" />
								</td>
							</tr>
						</template>
						<tr v-else-if="!users.data.length">
							<td colspan="6" class="px-5 py-12 text-center text-muted">
								<UIcon name="i-lucide-users" class="mx-auto mb-2 block size-8 text-dimmed" />
								{{ $t('users.empty') }}
							</td>
						</tr>
						<tr v-for="account in users?.data" v-else :key="account.id" class="hover:bg-elevated/50" :class="{ 'opacity-60': loading }" @dblclick="navigateTo(`/users/${account.id}`)">
							<td class="max-w-72 truncate px-5 py-3 font-medium text-highlighted" :title="account.email">
								{{ account.email }}
							</td>
							<td class="px-5 py-3">
								{{ account.plan ?? '—' }}
							</td>
							<td class="px-5 py-3">
								<RoleBadges :roles="account.staff_roles" :default-role="account.default_role" :catalog="roles" :linked="can('roles:read')" />
							</td>
							<td class="px-5 py-3">
								<UserStatusBadge :status="account.status" />
							</td>
							<td class="whitespace-nowrap px-5 py-3 text-muted">
								{{ formatDateTime(account.last_login_at) }}
							</td>
							<td class="px-5 py-3 text-right">
								<UButton :to="`/users/${account.id}`" color="neutral" variant="ghost" icon="i-lucide-eye" size="sm" :aria-label="$t('common.view', { name: account.email })" />
							</td>
						</tr>
					</tbody>
				</table>
			</div>
			<div class="flex flex-wrap items-center justify-between gap-3 border-t border-default px-5 py-3">
				<p class="text-xs text-muted">
					{{ $t('users.shown', { shown: users?.data.length ?? 0, total }) }}
				</p>
				<UPagination v-if="total > PAGE_SIZE" v-model:page="page" :total="total" :items-per-page="PAGE_SIZE" />
			</div>
		</div>
	</div>
</template>
