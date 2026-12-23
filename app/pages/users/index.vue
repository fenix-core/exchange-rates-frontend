<script setup lang="ts">
import type { AdminUser, Page, UserStatus } from '#shared/types/admin'

definePageMeta({ permission: 'users:read' })
useHead({ title: 'Usuarios' })

const PAGE_SIZE = 25
const SEARCH_DELAY_MS = 300
const ALL = 'all'

const api = useApi()
const search = ref('')
const status = ref<UserStatus | typeof ALL>(ALL)
const page = ref(1)
const email = ref('')

const statusItems = [
	{ label: 'Todos los estados', value: ALL },
	...Object.entries(USER_STATUS).map(([value, { label }]) => ({ label, value: value as UserStatus })),
]

let searchTimer: ReturnType<typeof setTimeout> | undefined
watch(search, (value) => {
	clearTimeout(searchTimer)
	searchTimer = setTimeout(() => {
		email.value = value.trim()
		page.value = 1
	}, SEARCH_DELAY_MS)
})
watch(status, () => {
	page.value = 1
})
onBeforeUnmount(() => clearTimeout(searchTimer))

const { data: users, status: loadStatus, error, refresh } = useAsyncData('users', () => api<Page<AdminUser>>('/api/admin/users', {
	query: {
		email: email.value || undefined,
		status: status.value === ALL ? undefined : status.value,
		skip: (page.value - 1) * PAGE_SIZE,
		limit: PAGE_SIZE,
	},
}), { watch: [email, status, page] })

const loading = computed(() => loadStatus.value === 'pending')
const total = computed(() => users.value?.meta.total ?? 0)
</script>

<template>
	<div class="space-y-5">
		<PageHeader title="Usuarios" description="Cuentas registradas, su estado y sus roles de gestión.">
			<UButton color="neutral" variant="ghost" icon="i-lucide-refresh-cw" :loading="loading" @click="refresh()">
				Actualizar
			</UButton>
		</PageHeader>

		<div class="flex flex-wrap gap-3 rounded-2xl border border-default bg-default p-4">
			<UInput v-model="search" icon="i-lucide-search" placeholder="Buscar por correo…" aria-label="Buscar por correo" class="w-full sm:max-w-md" />
			<USelect v-model="status" :items="statusItems" aria-label="Estado" class="w-full sm:w-52" />
		</div>

		<UAlert v-if="error" color="error" variant="subtle" role="alert" description="No se pudieron cargar los usuarios. Intenta actualizar." />

		<div v-else class="overflow-hidden rounded-2xl border border-default bg-default">
			<div class="overflow-x-auto" :aria-busy="loading">
				<table class="w-full text-sm">
					<thead class="border-b border-default text-left text-xs uppercase tracking-wide text-dimmed">
						<tr>
							<th class="px-5 py-3 font-semibold">
								Usuario
							</th>
							<th class="px-5 py-3 font-semibold">
								Plan
							</th>
							<th class="px-5 py-3 font-semibold">
								Roles de gestión
							</th>
							<th class="px-5 py-3 font-semibold">
								Estado
							</th>
							<th class="px-5 py-3 font-semibold">
								Último acceso
							</th>
							<th class="px-5 py-3 text-right font-semibold">
								Acciones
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
								No hay usuarios con esos filtros.
							</td>
						</tr>
						<tr v-for="account in users?.data" v-else :key="account.id" class="hover:bg-elevated/50" :class="{ 'opacity-60': loading }">
							<td class="px-5 py-3 font-medium text-highlighted">
								{{ account.email }}
							</td>
							<td class="px-5 py-3">
								{{ account.plan ?? '—' }}
							</td>
							<td class="px-5 py-3">
								<div class="flex flex-wrap gap-1">
									<UBadge v-for="role in account.staff_roles" :key="role" variant="subtle" size="sm">
										{{ roleName(role) }}
									</UBadge>
									<span v-if="!account.staff_roles.length" class="text-dimmed">—</span>
								</div>
							</td>
							<td class="px-5 py-3">
								<UserStatusBadge :status="account.status" />
							</td>
							<td class="whitespace-nowrap px-5 py-3 text-muted">
								{{ formatDateTime(account.last_login_at) }}
							</td>
							<td class="px-5 py-3 text-right">
								<UButton :to="`/users/${account.id}`" color="neutral" variant="ghost" icon="i-lucide-eye" size="sm" :aria-label="`Ver ${account.email}`" />
							</td>
						</tr>
					</tbody>
				</table>
			</div>
			<div class="flex flex-wrap items-center justify-between gap-3 border-t border-default px-5 py-3">
				<p class="text-xs text-muted">
					{{ users?.data.length ?? 0 }} de {{ total }} usuarios
				</p>
				<UPagination v-if="total > PAGE_SIZE" v-model:page="page" :total="total" :items-per-page="PAGE_SIZE" />
			</div>
		</div>
	</div>
</template>
