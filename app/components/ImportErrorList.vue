<script setup lang="ts">
import type { ImportDetail } from '#shared/types/admin'

// First errors of a job, as the API describes them.
const props = withDefaults(defineProps<{ job: ImportDetail, max?: number }>(), { max: 5 })
const entries = computed(() => props.job.error_log?.errors ?? [])
const hidden = computed(() => importCounts(props.job).errors - Math.min(entries.value.length, props.max))
</script>

<template>
	<ul v-if="entries.length" class="space-y-1 text-xs text-muted">
		<li v-for="(entry, index) in entries.slice(0, max)" :key="index" class="break-words">
			<span v-if="entry.sheet" class="font-medium">{{ $t('imports.sheet', { sheet: entry.sheet }) }} </span>
			<span v-if="entry.row_n" class="font-medium">{{ $t('imports.row', { row: entry.row_n }) }} </span>
			<span lang="en">{{ entry.message }}</span>
		</li>
		<li v-if="hidden > 0">
			{{ $t('imports.moreErrors', { count: hidden }) }}
		</li>
	</ul>
</template>
