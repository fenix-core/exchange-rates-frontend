<script setup lang="ts">
defineProps<{ selected: number }>()
const { codes } = usePermissionCatalog()
</script>

<template>
	<p class="text-xs text-muted" aria-live="polite">
		{{ selected ? $t('roles.selected', { selected, total: codes.length }) : $t('roles.selectOne') }}
	</p>
</template>
