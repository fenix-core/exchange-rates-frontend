<script setup lang="ts">
import type { StaffRole } from '#shared/types/admin'

// Assigned roles; the star marks the one the account signs in with. `catalog`
// has the names of the roles that are not built in.
const props = defineProps<{ roles: string[], defaultRole: string | null, catalog?: StaffRole[] | null, linked?: boolean }>()
const { roleName } = useApiTexts()
const nameOf = (code: string) => roleName(code, props.catalog?.find(role => role.code === code)?.name)
const NuxtLink = resolveComponent('NuxtLink')
</script>

<template>
	<div class="flex flex-wrap gap-1">
		<UBadge
			v-for="role in roles"
			:key="role"
			:as="linked ? NuxtLink : 'span'"
			:to="linked ? `/roles/${role}` : undefined"
			variant="subtle"
			size="sm"
			:title="role === defaultRole ? $t('users.signInRole') : undefined"
		>
			<UIcon v-if="role === defaultRole" name="i-lucide-star" class="size-3 shrink-0 text-warning" />
			{{ nameOf(role) }}
			<span v-if="role === defaultRole" class="sr-only">({{ $t('users.signInRole') }})</span>
		</UBadge>
		<span v-if="!roles.length" class="text-dimmed">—</span>
	</div>
</template>
