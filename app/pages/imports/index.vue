<script setup lang="ts">
import type { ImportDetail, ImportSummary } from '#shared/types/admin'

definePageMeta({ action: 'imports:read' })
const { t } = useI18n()
useHead({ title: () => t('nav.imports') })

const api = useApi()
const toast = useToast()
const { can } = usePermissions()
const { formatDateTime } = useFormat()
const creating = ref(false)
const detail = ref<ImportDetail>()
const showingDetail = computed({
	get: () => !!detail.value,
	set: (isOpen) => {
		if (!isOpen) {
			detail.value = undefined
		}
	},
})

const { data: imports, error, refresh } = useAsyncData('imports', async () => {
	const { data } = await api<{ data: ImportSummary[] }>('/api/admin/imports')
	return data
})

const hasDetail = (job: ImportSummary) => job.status === 'partial' || job.status === 'failed' || !!job.rates_changed

async function showDetail(job: ImportSummary) {
	try {
		const { data } = await api<{ data: ImportDetail }>(`/api/admin/imports/${job.id}`)
		detail.value = data
	}
	catch {
		toast.add({ title: t('imports.detailFailed'), color: 'error' })
	}
}
</script>

<template>
	<div class="space-y-5">
		<PageHeader :title="$t('nav.imports')" :description="$t('imports.description')">
			<UButton color="neutral" variant="soft" icon="i-lucide-refresh-cw" @click="refresh()">
				{{ $t('common.refresh') }}
			</UButton>
			<UButton v-if="can('imports:create')" icon="i-lucide-file-up" @click="creating = true">
				{{ $t('imports.create') }}
			</UButton>
		</PageHeader>

		<UAlert v-if="error" color="error" variant="subtle" role="alert" :description="$t('imports.loadFailed')" />
		<USkeleton v-else-if="!imports" class="h-48 rounded-2xl" />
		<div v-else-if="!imports.length" class="rounded-2xl border border-default bg-default px-5 py-12 text-center text-sm text-muted">
			<UIcon name="i-lucide-file-up" class="mx-auto mb-2 block size-8 text-dimmed" />
			{{ $t('imports.empty') }}
		</div>
		<div v-else class="overflow-hidden rounded-2xl border border-default bg-default">
			<!-- Small screens: one card per import instead of a wide table. -->
			<ul class="divide-y divide-default text-sm md:hidden">
				<li v-for="job in imports" :key="job.id" class="space-y-1 px-5 py-4">
					<p class="break-words font-medium text-highlighted">
						{{ job.filename }}
					</p>
					<p class="text-xs text-muted">
						{{ job.provider_name }} · {{ formatDateTime(job.created_at) }}
					</p>
					<p class="text-xs text-muted">
						{{ $t('imports.rowCounts', { rates: job.rows_ok, changed: job.rates_changed ?? '—', errors: job.rows_err }) }}
					</p>
					<div class="flex flex-wrap items-center gap-2">
						<ImportStatusBadge :status="job.status" />
						<UBadge v-if="job.dry_run" color="neutral" variant="outline" size="sm">
							{{ $t('imports.onlyValidated') }}
						</UBadge>
						<UButton v-if="hasDetail(job)" color="neutral" variant="link" size="xs" @click="showDetail(job)">
							{{ $t('imports.viewDetail') }}
						</UButton>
					</div>
				</li>
			</ul>
			<table class="hidden w-full text-sm md:table">
				<thead class="border-b border-default text-left text-xs uppercase tracking-wide text-dimmed">
					<tr>
						<th class="px-5 py-3 font-semibold">
							{{ $t('imports.file') }}
						</th>
						<th class="px-5 py-3 font-semibold">
							{{ $t('imports.date') }}
						</th>
						<th class="px-5 py-3 text-right font-semibold">
							{{ $t('imports.rates') }}
						</th>
						<th class="px-5 py-3 text-right font-semibold">
							{{ $t('imports.changed') }}
						</th>
						<th class="px-5 py-3 font-semibold">
							{{ $t('common.status') }}
						</th>
						<th class="px-5 py-3 text-right font-semibold">
							{{ $t('common.actions') }}
						</th>
					</tr>
				</thead>
				<tbody class="divide-y divide-default">
					<tr v-for="job in imports" :key="job.id" class="hover:bg-elevated/50">
						<td class="max-w-80 px-5 py-3">
							<p class="truncate font-medium text-highlighted" :title="job.filename">
								{{ job.filename }}
							</p>
							<p class="truncate text-xs text-muted">
								{{ job.provider_name }}
							</p>
						</td>
						<td class="px-5 py-3">
							{{ formatDateTime(job.created_at) }}
						</td>
						<td class="px-5 py-3 text-right tabular-nums">
							{{ job.rows_ok }}
						</td>
						<td class="px-5 py-3 text-right tabular-nums">
							{{ job.rates_changed ?? '—' }}
						</td>
						<td class="px-5 py-3">
							<div class="flex flex-wrap gap-2">
								<ImportStatusBadge :status="job.status" />
								<UBadge v-if="job.dry_run" color="neutral" variant="outline" size="sm">
									{{ $t('imports.onlyValidated') }}
								</UBadge>
							</div>
						</td>
						<td class="px-5 py-3 text-right">
							<UButton v-if="hasDetail(job)" color="neutral" variant="ghost" size="sm" @click="showDetail(job)">
								{{ $t('imports.viewDetail') }}
							</UButton>
						</td>
					</tr>
				</tbody>
			</table>
		</div>

		<ImportForm v-if="can('imports:create')" v-model:open="creating" @finished="refresh()" />
		<UModal v-model:open="showingDetail" :title="$t('imports.detailOf', { file: detail?.filename ?? '' })" :description="$t(detail?.dry_run ? 'imports.willChange' : 'imports.didChange')" :ui="{ content: 'max-w-2xl' }">
			<template #body>
				<div v-if="detail" class="space-y-4 text-sm">
					<ImportCounts :job="detail" />
					<ImportChangeList :job="detail" />
					<ImportErrorList :job="detail" :max="50" />
				</div>
			</template>
		</UModal>
	</div>
</template>
