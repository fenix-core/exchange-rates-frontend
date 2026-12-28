<script setup lang="ts">
import type { UserStatus } from '#shared/types/admin'

defineProps<{ status: UserStatus }>()
</script>

<template>
	<UBadge :color="USER_STATUS[status].color" variant="subtle" size="sm">
		{{ $t(USER_STATUS[status].label) }}
	</UBadge>
</template>
