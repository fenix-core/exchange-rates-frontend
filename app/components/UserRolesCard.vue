<script setup lang="ts">
import type { AdminUserDetail, StaffRole } from '#shared/types/admin'

const props = defineProps<{ account: AdminUserDetail, roles: StaffRole[] }>()
const emit = defineEmits<{ saved: [] }>()

const { user: me } = useAuth()
const { can } = usePermissions()
const { roleName, roleDescription } = useApiTexts()
const { saving, save } = useSave()
const { t } = useI18n()

// The API rejects changes to one's own roles, except which one to start with.
const isSelf = computed(() => props.account.id === me.value?.id)
const canAssign = computed(() => can('users:roles') && !isSelf.value)
const canSetDefault = computed(() => canAssign.value || isSelf.value)

const assigned = computed(() => props.roles.filter(({ code }) => props.account.staff_roles.includes(code)))
const available = computed(() => props.roles
	.filter(({ code }) => !props.account.staff_roles.includes(code))
	.map(({ code, name }) => ({ label: roleName(code, name), value: code })))

const url = computed(() => `/api/admin/users/${props.account.id}/staff-roles`)
const roleToAdd = ref<string>()
const roleToRemove = ref<StaffRole | null>(null)

async function add() {
	if (roleToAdd.value && await save(url.value, { roles: [...props.account.staff_roles, roleToAdd.value] }, t('users.roleAdded'))) {
		roleToAdd.value = undefined
		emit('saved')
	}
}

async function remove(role: StaffRole) {
	if (await save(url.value, { roles: props.account.staff_roles.filter(code => code !== role.code) }, t('users.roleRemoved'))) {
		roleToRemove.value = null
		emit('saved')
	}
}

async function makeDefault({ code }: StaffRole) {
	const saved = isSelf.value
		? await save('/api/admin/me/default-role', { role: code }, t('users.defaultSaved'))
		: await save(url.value, { roles: props.account.staff_roles, default_role: code }, t('users.defaultSaved'))
	if (saved) {
		if (isSelf.value && me.value) {
			me.value.defaultRole = code
		}
		emit('saved')
	}
}
</script>

<template>
	<section class="overflow-hidden rounded-2xl border border-default bg-default">
		<div class="flex flex-wrap items-center justify-between gap-4 border-b border-default px-4 py-4 sm:px-6">
			<div>
				<h2 class="font-bold text-highlighted">
					{{ $t('users.staffRoles') }}
				</h2>
				<p class="text-xs text-muted">
					{{ $t(isSelf ? 'users.ownRoles' : 'users.rolesHelp') }}
				</p>
			</div>
			<div v-if="canAssign && available.length" class="flex items-center gap-2">
				<USelect v-model="roleToAdd" :items="available" :placeholder="$t('users.selectRole')" :aria-label="$t('users.selectRole')" class="w-52" />
				<UButton variant="soft" icon="i-lucide-plus" :disabled="!roleToAdd" :loading="saving" @click="add">
					{{ $t('users.addRole') }}
				</UButton>
			</div>
		</div>
		<div class="overflow-x-auto">
			<table class="w-full text-sm">
				<thead class="border-b border-default text-left text-xs uppercase tracking-wide text-dimmed">
					<tr>
						<th class="px-4 py-3 sm:px-6 font-semibold">
							{{ $t('roles.role') }}
						</th>
						<th class="hidden px-4 py-3 sm:px-6 font-semibold sm:table-cell">
							{{ $t('roles.descriptionColumn') }}
						</th>
						<th class="px-4 py-3 sm:px-6 text-right font-semibold">
							{{ $t('common.actions') }}
						</th>
					</tr>
				</thead>
				<tbody class="divide-y divide-default">
					<tr v-if="!assigned.length">
						<td colspan="3" class="px-6 py-10 text-center text-muted">
							<UIcon name="i-lucide-shield" class="mx-auto mb-2 block size-7 text-dimmed" />
							{{ $t('users.noRoles') }}
						</td>
					</tr>
					<tr v-for="role in assigned" :key="role.code" class="hover:bg-elevated/50">
						<td class="px-4 py-3 sm:px-6">
							<NuxtLink :to="`/roles/${role.code}`" class="font-semibold text-primary hover:underline">
								{{ roleName(role.code, role.name) }}
							</NuxtLink>
						</td>
						<td class="hidden px-4 py-3 sm:px-6 text-muted sm:table-cell">
							{{ roleDescription(role.code, role.description) ?? '—' }}
						</td>
						<td class="px-4 py-3 sm:px-6">
							<div class="flex items-center justify-end gap-1">
								<UBadge v-if="role.code === account.default_role" color="warning" variant="subtle" icon="i-lucide-star" :title="$t('users.signInRole')" class="whitespace-nowrap">
									{{ $t('users.defaultRole') }}
								</UBadge>
								<UTooltip v-else-if="canSetDefault" :text="$t('users.makeDefault')">
									<UButton
										color="neutral"
										variant="ghost"
										icon="i-lucide-star"
										size="sm"
										:disabled="saving"
										:aria-label="$t('users.makeRoleDefault', { role: roleName(role.code, role.name) })"
										@click="makeDefault(role)"
									/>
								</UTooltip>
								<UTooltip v-if="canAssign" :text="$t('users.removeRole')">
									<UButton
										color="error"
										variant="ghost"
										icon="i-lucide-user-minus"
										size="sm"
										:disabled="saving"
										:aria-label="$t('users.removeNamedRole', { role: roleName(role.code, role.name) })"
										@click="roleToRemove = role"
									/>
								</UTooltip>
							</div>
						</td>
					</tr>
				</tbody>
			</table>
		</div>

		<UModal
			:open="roleToRemove !== null"
			:title="$t('users.removeRole')"
			:description="account.email"
			@update:open="open => { if (!open) roleToRemove = null }"
		>
			<template #body>
				{{ roleToRemove && $t('users.removeWarning', { role: roleName(roleToRemove.code, roleToRemove.name) }) }}
			</template>
			<template #footer>
				<div class="flex w-full justify-end gap-2">
					<UButton color="neutral" variant="ghost" @click="roleToRemove = null">
						{{ $t('common.cancel') }}
					</UButton>
					<UButton v-if="roleToRemove" color="error" :loading="saving" @click="remove(roleToRemove)">
						{{ $t('users.removeRole') }}
					</UButton>
				</div>
			</template>
		</UModal>
	</section>
</template>
