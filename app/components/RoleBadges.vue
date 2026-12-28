<script setup lang="ts">
// Assigned roles; the star marks the one the account signs in with.
defineProps<{ roles: string[], defaultRole: string | null, linked?: boolean }>()
const { roleName } = useApiTexts()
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
			{{ roleName(role) }}
			<span v-if="role === defaultRole" class="sr-only">({{ $t('users.signInRole') }})</span>
		</UBadge>
		<span v-if="!roles.length" class="text-dimmed">—</span>
	</div>
</template>
