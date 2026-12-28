<script setup lang="ts">
import type { AdminUser, Page } from '#shared/types/admin'

const props = defineProps<{ role: string }>()
const PAGE_SIZE = 25

const api = useApi()
const { formatDateTime } = useFormat()
const page = ref(1)
const { data: users, error } = useAsyncData(`role-users-${props.role}`, () => api<Page<AdminUser>>('/api/admin/users', {
	query: { role: props.role, skip: (page.value - 1) * PAGE_SIZE, limit: PAGE_SIZE },
}), { watch: [page] })
const total = computed(() => users.value?.meta.total ?? 0)
</script>

<template>
	<section class="overflow-hidden rounded-2xl border border-default bg-default">
		<div class="border-b border-default px-6 py-4">
			<h2 class="font-bold text-highlighted">
				{{ $t('roles.users') }}
			</h2>
			<p class="text-xs text-muted">
				{{ $t('roles.usersHelp') }}
			</p>
		</div>
		<UAlert v-if="error" color="error" variant="subtle" role="alert" class="rounded-none" :description="$t('users.loadFailed')" />
		<div v-else class="overflow-x-auto">
			<table class="w-full text-sm">
				<thead class="border-b border-default text-left text-xs uppercase tracking-wide text-dimmed">
					<tr>
						<th class="px-6 py-3 font-semibold">
							{{ $t('users.user') }}
						</th>
						<th class="px-6 py-3 font-semibold">
							{{ $t('common.status') }}
						</th>
						<th class="hidden px-6 py-3 font-semibold md:table-cell">
							{{ $t('users.lastLogin') }}
						</th>
					</tr>
				</thead>
				<tbody class="divide-y divide-default">
					<tr v-if="!users">
						<td colspan="3" class="px-6 py-4">
							<USkeleton class="h-4 w-full" />
						</td>
					</tr>
					<tr v-else-if="!users.data.length">
						<td colspan="3" class="px-6 py-10 text-center text-muted">
							<UIcon name="i-lucide-users" class="mx-auto mb-2 block size-7 text-dimmed" />
							{{ $t('roles.noUsers') }}
						</td>
					</tr>
					<tr v-for="account in users?.data" :key="account.id" class="hover:bg-elevated/50">
						<td class="px-6 py-3">
							<div class="flex items-center gap-1.5">
								<NuxtLink :to="`/users/${account.id}`" class="break-all font-semibold text-primary hover:underline">
									{{ account.email }}
								</NuxtLink>
								<UTooltip v-if="account.default_role === role" :text="$t('users.signInRole')">
									<UIcon name="i-lucide-star" class="size-3.5 shrink-0 text-warning" role="img" :aria-label="$t('users.signInRole')" />
								</UTooltip>
							</div>
						</td>
						<td class="px-6 py-3">
							<UserStatusBadge :status="account.status" />
						</td>
						<td class="hidden whitespace-nowrap px-6 py-3 text-muted md:table-cell">
							{{ formatDateTime(account.last_login_at) }}
						</td>
					</tr>
				</tbody>
			</table>
		</div>
		<div v-if="total > PAGE_SIZE" class="flex justify-end border-t border-default px-6 py-3">
			<UPagination v-model:page="page" :total="total" :items-per-page="PAGE_SIZE" />
		</div>
	</section>
</template>
