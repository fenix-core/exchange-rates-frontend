<script setup lang="ts">
import type { StaffRole } from '#shared/types/admin'

definePageMeta({ permission: 'users:read' })
useHead({ title: 'Roles' })

const api = useApi()
const { data: roles, error } = useAsyncData('roles', async () => (await api<{ data: StaffRole[] }>('/api/admin/roles')).data)
</script>

<template>
	<div class="space-y-5">
		<PageHeader title="Roles" description="Roles de gestión y sus permisos. Se asignan desde la ficha de cada usuario." />
		<UAlert v-if="error" color="error" variant="subtle" role="alert" description="No se pudieron cargar los roles. Intenta de nuevo." />
		<div v-else class="grid gap-4 lg:grid-cols-2">
			<template v-if="!roles">
				<USkeleton v-for="card in 4" :key="card" class="h-36 rounded-2xl" />
			</template>
			<section v-for="role in roles" :key="role.code" class="rounded-2xl border border-default bg-default p-6">
				<h2 class="font-bold text-highlighted">
					{{ roleName(role.code, role.name) }}
				</h2>
				<p class="text-xs text-dimmed">
					{{ role.code }}
				</p>
				<p v-if="roleDescription(role.code, role.description)" class="mt-2 text-sm text-muted">
					{{ roleDescription(role.code, role.description) }}
				</p>
				<div class="mt-4 flex flex-wrap gap-1.5">
					<UBadge v-for="permission in role.permissions" :key="permission" color="neutral" variant="subtle" size="sm">
						{{ permission }}
					</UBadge>
				</div>
			</section>
		</div>
	</div>
</template>
