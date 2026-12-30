<script setup lang="ts">
import type { StaffRole } from '#shared/types/admin'

definePageMeta({ action: 'roles:read' })

const { code } = useRoute('roles-code').params
const api = useApi()
const { t } = useI18n()
const { can } = usePermissions()
const { permissionAction, permissionDescription, permissionModule, roleName, roleDescription } = useApiTexts()

const { data: roles, error, refresh } = useAsyncData('roles', async () => (await api<{ data: StaffRole[] }>('/api/admin/roles')).data)
const role = computed(() => roles.value?.find(candidate => candidate.code === code))
useHead({ title: () => (role.value ? roleName(role.value.code, role.value.name) : t('nav.roles')) })

const { user } = useAuth()
const editable = computed(() => canEditRole(String(code), user.value?.activeRole))
const editing = ref(false)
const renaming = ref(false)
const otherNames = computed(() => (roles.value ?? []).filter(other => other.code !== code).map(other => roleName(other.code, other.name)))
const modules = computed(() => groupPermissions(role.value?.permissions ?? []))

const tab = ref('permissions')
const tabs = computed(() => [
	{ label: t('roles.permissions'), value: 'permissions', icon: 'i-lucide-key-round' },
	...(can('users:read') ? [{ label: t('roles.users'), value: 'users', icon: 'i-lucide-users' }] : []),
])
</script>

<template>
	<div class="space-y-5">
		<UButton to="/roles" color="neutral" variant="ghost" icon="i-lucide-arrow-left" size="sm">
			{{ $t('nav.roles') }}
		</UButton>

		<UAlert v-if="error" color="error" variant="subtle" role="alert" :description="$t('roles.loadFailed')" />
		<USkeleton v-else-if="!roles" class="h-28 rounded-2xl" />
		<div v-else-if="!role" class="rounded-2xl border border-default bg-default p-12 text-center text-muted">
			<UIcon name="i-lucide-search-x" class="mx-auto mb-3 block size-10 text-dimmed" />
			{{ $t('roles.notFound') }}
		</div>

		<template v-else>
			<section class="rounded-2xl border border-default bg-default p-6">
				<div class="flex flex-wrap items-start justify-between gap-4">
					<div>
						<h1 class="text-2xl font-extrabold text-highlighted">
							{{ roleName(role.code, role.name) }}
						</h1>
						<p class="mt-1 text-sm text-muted">
							{{ roleDescription(role.code, role.description) }}
						</p>
						<p class="mt-1 text-xs text-dimmed">
							{{ role.code }}
						</p>
					</div>
					<div class="flex flex-wrap gap-2">
						<UButton v-if="can('roles:update') && !role.is_system" color="neutral" variant="soft" icon="i-lucide-pencil" @click="renaming = true">
							{{ $t('roles.rename') }}
						</UButton>
						<UTooltip v-if="can('roles:permissions')" :text="$t('roles.protected')" :disabled="editable">
							<span>
								<UButton variant="soft" icon="i-lucide-key-round" :disabled="!editable" @click="editing = true">
									{{ $t('roles.editPermissions') }}
								</UButton>
							</span>
						</UTooltip>
						<RoleDeleteButton v-if="can('roles:delete') && !role.is_system" :role="role" />
					</div>
				</div>
			</section>

			<UTabs v-model="tab" :items="tabs" :content="false" />

			<section v-if="tab === 'permissions'" class="overflow-x-auto rounded-2xl border border-default bg-default">
				<table class="w-full text-sm">
					<thead class="border-b border-default text-left text-xs uppercase tracking-wide text-dimmed">
						<tr>
							<th class="w-56 px-6 py-3 font-semibold">
								{{ $t('roles.module') }}
							</th>
							<th class="px-6 py-3 font-semibold">
								{{ $t('roles.permissions') }}
							</th>
						</tr>
					</thead>
					<tbody class="divide-y divide-default">
						<tr v-if="!modules.length">
							<td colspan="2" class="px-6 py-10 text-center text-muted">
								{{ $t('roles.noPermissions') }}
							</td>
						</tr>
						<tr v-for="group in modules" :key="group.module">
							<td class="px-6 py-4">
								<div class="flex items-center gap-2 font-semibold text-highlighted">
									<UIcon :name="moduleIcon(group.module)" class="size-4 shrink-0 text-muted" />
									{{ permissionModule(group.module) }}
								</div>
							</td>
							<td class="px-6 py-4">
								<div class="flex flex-wrap gap-2">
									<UBadge v-for="permission in group.permissions" :key="permission" variant="subtle" :title="permissionDescription(permission)">
										{{ permissionAction(actionOf(permission)) }}
									</UBadge>
								</div>
							</td>
						</tr>
					</tbody>
				</table>
			</section>
			<RoleUsersCard v-else :role="role.code" />

			<RoleForm v-model:open="renaming" :role="role" :names="otherNames" @saved="refresh()" />
			<RolePermissionsModal v-model:open="editing" :role="role" @saved="refresh()" />
		</template>
	</div>
</template>
