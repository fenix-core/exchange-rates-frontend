<script setup lang="ts">
import type { DropdownMenuItem } from '@nuxt/ui'

// Active role under the user's email. With several roles it opens a menu to
// switch, or to start every session with the active one.
const { user, switchRole } = useAuth()
const { roleName } = useApiTexts()
const { saving, save } = useSave()
const toast = useToast()
const { t } = useI18n()

const roles = computed(() => user.value?.roles ?? [])
const active = computed(() => roles.value.find(({ code }) => code === user.value?.activeRole))
const activeName = computed(() => active.value && roleName(active.value.code, active.value.name))

const switching = ref(false)
async function change(role: string) {
	if (switching.value || role === active.value?.code) {
		return
	}
	switching.value = true
	try {
		await switchRole(role)
	}
	catch {
		toast.add({ title: t('nav.roleFailed'), color: 'error' })
		switching.value = false
	}
}

async function startWithActive() {
	const role = active.value
	if (!role || saving.value) {
		return
	}
	if (await save('/api/admin/me/default-role', { role: role.code }, t('nav.defaultRoleSaved', { role: activeName.value ?? '' })) && user.value) {
		user.value.defaultRole = role.code
	}
}

const items = computed<DropdownMenuItem[][]>(() => {
	const groups: DropdownMenuItem[][] = [roles.value.map(({ code, name }) => ({
		label: roleName(code, name),
		description: code === user.value?.defaultRole ? t('nav.defaultRole') : undefined,
		type: 'checkbox',
		checked: code === active.value?.code,
		onSelect: () => change(code),
	}))]
	if (active.value && active.value.code !== user.value?.defaultRole) {
		groups.push([{ label: t('nav.startWithRole'), icon: 'i-lucide-star', onSelect: startWithActive }])
	}
	return groups
})
</script>

<template>
	<UDropdownMenu v-if="roles.length > 1" :items="items" :content="{ align: 'start', side: 'top' }">
		<button
			type="button"
			class="flex min-h-6 max-w-full cursor-pointer items-center gap-1 rounded text-xs text-muted transition-colors hover:text-primary focus-visible:outline-2 focus-visible:outline-primary"
			:aria-label="$t('nav.switchRole', { role: activeName ?? '' })"
			:title="$t('nav.switchRole', { role: activeName ?? '' })"
			:disabled="switching"
		>
			<span class="truncate">{{ activeName }}</span>
			<UIcon :name="switching ? 'i-lucide-loader-circle' : 'i-lucide-chevron-down'" class="size-3 shrink-0" :class="{ 'animate-spin': switching }" />
		</button>
	</UDropdownMenu>
	<p v-else-if="activeName" class="truncate text-xs text-muted">
		{{ activeName }}
	</p>
</template>
