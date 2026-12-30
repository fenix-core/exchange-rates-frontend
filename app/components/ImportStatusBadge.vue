<script setup lang="ts">
import type { ImportStatus } from '#shared/types/admin'

defineProps<{ status: ImportStatus }>()
</script>

<template>
	<UBadge :color="IMPORT_STATUS[status].color" variant="subtle" size="sm">
		{{ $t(IMPORT_STATUS[status].label) }}
	</UBadge>
</template>
