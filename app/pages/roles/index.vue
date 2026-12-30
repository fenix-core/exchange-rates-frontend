<script setup lang="ts">
import type { StaffRole } from '#shared/types/admin'

definePageMeta({ action: 'roles:read' })
const { t } = useI18n()
useHead({ title: () => t('nav.roles') })

const { roleName, roleDescription } = useApiTexts()
const { can } = usePermissions()
const { user } = useAuth()
const api = useApi()
const { data: roles, status, error, refresh } = useAsyncData('roles', async () => (await api<{ data: StaffRole[] }>('/api/admin/roles')).data)

const editing = ref(false)
const edited = ref<StaffRole>()
function edit(code: string) {
	edited.value = roles.value?.find(role => role.code === code)
	editing.value = true
}

const creating = ref(false)
const names = computed(() => (roles.value ?? []).map(({ code, name }) => roleName(code, name)))

const search = ref('')
const rows = computed(() => (roles.value ?? [])
	.map(({ code, name, description, permissions }) => ({
		code,
		name: roleName(code, name),
		description: roleDescription(code, description) ?? '—',
		permissions: permissions.length,
	}))
	.filter(({ code, name, description }) => matchesSearch(search.value, [code, name, description])))
</script>

<template>
	<div class="space-y-5">
		<PageHeader :title="$t('nav.roles')" :description="$t('roles.description')">
			<UButton color="neutral" variant="ghost" icon="i-lucide-refresh-cw" :loading="status === 'pending'" @click="refresh()">
				{{ $t('common.refresh') }}
			</UButton>
			<UButton v-if="can('roles:create')" icon="i-lucide-plus" @click="creating = true">
				{{ $t('roles.create') }}
			</UButton>
		</PageHeader>

		<div class="rounded-2xl border border-default bg-default p-4">
			<UInput v-model="search" icon="i-lucide-search" :placeholder="$t('roles.search')" :aria-label="$t('roles.search')" class="w-full sm:max-w-md" />
		</div>

		<UAlert v-if="error" color="error" variant="subtle" role="alert" :description="$t('roles.loadFailed')" />

		<div v-else class="overflow-x-auto rounded-2xl border border-default bg-default">
			<table class="w-full text-sm">
				<thead class="border-b border-default text-left text-xs uppercase tracking-wide text-dimmed">
					<tr>
						<th class="px-3 py-3 sm:px-5 font-semibold">
							{{ $t('roles.role') }}
						</th>
						<th class="hidden px-3 py-3 sm:px-5 font-semibold sm:table-cell">
							{{ $t('roles.descriptionColumn') }}
						</th>
						<th class="px-3 py-3 sm:px-5 font-semibold">
							{{ $t('roles.permissions') }}
						</th>
						<th class="px-3 py-3 sm:px-5 text-right font-semibold">
							{{ $t('common.actions') }}
						</th>
					</tr>
				</thead>
				<tbody class="divide-y divide-default">
					<template v-if="!roles">
						<tr v-for="row in 5" :key="row">
							<td colspan="4" class="px-5 py-4">
								<USkeleton class="h-4 w-full" />
							</td>
						</tr>
					</template>
					<tr v-else-if="!rows.length">
						<td colspan="4" class="px-5 py-12 text-center text-muted">
							<UIcon name="i-lucide-shield" class="mx-auto mb-2 block size-8 text-dimmed" />
							{{ $t('roles.empty') }}
						</td>
					</tr>
					<tr v-for="role in rows" v-else :key="role.code" class="hover:bg-elevated/50" @dblclick="navigateTo(`/roles/${role.code}`)">
						<td class="px-3 py-3 sm:px-5">
							<UBadge variant="subtle">
								{{ role.name }}
							</UBadge>
						</td>
						<td class="hidden px-3 py-3 sm:px-5 text-muted sm:table-cell">
							{{ role.description }}
						</td>
						<td class="px-3 py-3 sm:px-5 text-muted">
							{{ role.permissions }}
						</td>
						<td class="whitespace-nowrap px-3 py-3 sm:px-5 text-right">
							<UTooltip v-if="can('roles:permissions') && canEditRole(role.code, user?.activeRole)" :text="$t('roles.editPermissions')">
								<UButton color="neutral" variant="ghost" icon="i-lucide-key-round" size="sm" :aria-label="$t('roles.permissionsOf', { role: role.name })" @click="edit(role.code)" />
							</UTooltip>
							<UButton :to="`/roles/${role.code}`" color="neutral" variant="ghost" icon="i-lucide-eye" size="sm" :aria-label="$t('common.view', { name: role.name })" />
						</td>
					</tr>
				</tbody>
			</table>
		</div>

		<RoleForm v-model:open="creating" :names="names" />
		<RolePermissionsModal v-if="edited" v-model:open="editing" :role="edited" @saved="refresh()" />
	</div>
</template>
