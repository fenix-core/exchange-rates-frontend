<script setup lang="ts">
import type { ImportDetail } from '#shared/types/admin'

const props = defineProps<{ job: ImportDetail }>()
const counts = computed(() => importCounts(props.job))
</script>

<template>
	<div class="text-muted">
		<p v-if="counts.changed !== null">
			{{ $t('imports.effect', { added: counts.added, changed: counts.changed, unchanged: counts.unchanged }) }}
		</p>
		<p>
			{{ $t('imports.counts', { errors: counts.errors, skipped: counts.skipped }) }}
		</p>
	</div>
</template>
