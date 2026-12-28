<script setup lang="ts">
defineProps<{ active: boolean }>()
</script>

<template>
	<UBadge :color="active ? 'success' : 'neutral'" variant="subtle" size="sm">
		{{ $t(active ? 'webhooks.active' : 'webhooks.inactive') }}
	</UBadge>
</template>
