<script setup lang="ts">
import type { ImportDetail } from '#shared/types/admin'

// Stored rates that an import replaced, or would replace.
const props = defineProps<{ job: ImportDetail }>()
const { formatDate, formatRate } = useFormat()
const changes = computed(() => props.job.change_log?.changes ?? [])
const hidden = computed(() => (props.job.rates_changed ?? 0) - changes.value.length)
</script>

<template>
	<div v-if="changes.length" class="max-h-60 overflow-auto rounded-lg border border-default">
		<table class="w-full text-xs">
			<caption class="sr-only">
				{{ $t(job.dry_run ? 'imports.willChange' : 'imports.didChange') }}
			</caption>
			<thead class="sticky top-0 bg-elevated text-left text-muted">
				<tr>
					<th class="px-3 py-2 font-semibold">
						{{ $t('imports.date') }}
					</th>
					<th class="px-3 py-2 font-semibold">
						{{ $t('imports.currency') }}
					</th>
					<th class="px-3 py-2 text-right font-semibold">
						{{ $t(job.dry_run ? 'imports.currentRate' : 'imports.previousRate') }}
					</th>
					<th class="px-3 py-2 text-right font-semibold">
						{{ $t('imports.newRate') }}
					</th>
				</tr>
			</thead>
			<tbody class="divide-y divide-default">
				<tr v-for="(change, index) in changes" :key="index">
					<td class="whitespace-nowrap px-3 py-1.5">
						{{ formatDate(change.value_date) }}
					</td>
					<td class="px-3 py-1.5">
						{{ change.currency }}
					</td>
					<td class="px-3 py-1.5 text-right tabular-nums text-muted">
						{{ formatRate(change.old_rate) }}
					</td>
					<td class="px-3 py-1.5 text-right font-medium tabular-nums text-highlighted">
						{{ formatRate(change.new_rate) }}
					</td>
				</tr>
			</tbody>
		</table>
		<p v-if="hidden > 0" class="px-3 py-2 text-xs text-muted">
			{{ $t('imports.moreErrors', { count: hidden }) }}
		</p>
	</div>
</template>
