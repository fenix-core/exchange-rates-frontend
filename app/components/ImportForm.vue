<script setup lang="ts">
import type { HistoryFile, ImportFormat } from '#shared/types/admin'
import type { ImportItem } from '~/composables/useImportRun'

// Imports a provider's official files: first a check that saves nothing, then
// the import itself.
const open = defineModel<boolean>('open', { required: true })
const emit = defineEmits<{ finished: [] }>()

const api = useApi()
const { t } = useI18n()
const { running, outcomes, run, reset } = useImportRun()

const provider = ref('')
const origin = ref<'source' | 'upload'>('source')
const selected = ref<string[]>([])
const uploads = ref<File[]>([])

const { data: formats, error: formatsError, execute: loadFormats } = useAsyncData('import-formats', async () => {
	const { data } = await api<{ data: ImportFormat[] }>('/api/admin/import-formats')
	return data
}, { immediate: false })

const files = ref<HistoryFile[]>()
const filesFailed = ref(false)

const format = computed(() => formats.value?.find(entry => entry.provider === provider.value))
const fromSource = computed(() => !!format.value?.has_history_files && origin.value === 'source')

watch(open, async (isOpen) => {
	if (!isOpen) {
		return
	}
	clear()
	await loadFormats()
	provider.value ||= (formats.value?.find(entry => entry.has_history_files) ?? formats.value?.[0])?.provider ?? ''
})

async function loadFiles() {
	const code = provider.value
	files.value = undefined
	filesFailed.value = false
	try {
		const { data } = await api<{ data: HistoryFile[] }>(`/api/admin/providers/${code}/history-files`)
		if (code === provider.value) {
			files.value = data
		}
	}
	catch {
		filesFailed.value = code === provider.value
	}
}

function clear() {
	selected.value = []
	uploads.value = []
	reset()
}

watch([open, format], ([isOpen, current], [wasOpen, previous]) => {
	if (current !== previous) {
		clear()
	}
	if (isOpen && current?.has_history_files && (current !== previous || !wasOpen)) {
		loadFiles()
	}
})
watch(origin, clear)

const items = computed<ImportItem[]>(() => (fromSource.value
	? (files.value ?? [])
			.filter(file => selected.value.includes(file.name))
			.map(file => ({ name: file.name, label: t('imports.quarter', { quarter: quarterName(file), year: file.year }) }))
	: uploads.value.map((file, index) => ({ name: `${index}:${file.name}`, label: file.name, file }))))

const started = computed(() => Object.keys(outcomes.value).length > 0)
const ready = computed(() => items.value.filter(({ name }) => canImport(outcomes.value[name]?.validated) && !outcomes.value[name]?.imported))
const toOverwrite = computed(() => ready.value.reduce((total, { name }) => total + (outcomes.value[name]?.validated?.rates_changed ?? 0), 0))
const finished = computed(() => items.value.filter(({ name }) => outcomes.value[name] && !outcomes.value[name].running).length)

const originTabs = computed(() => [
	{ label: t('imports.fromSource'), value: 'source', icon: 'i-lucide-cloud-download' },
	{ label: t('imports.upload'), value: 'upload', icon: 'i-lucide-file-up' },
])
const allSelected = computed(() => {
	const total = files.value?.length ?? 0
	return selected.value.length === 0 ? false : selected.value.length === total || 'indeterminate'
})

function selectAll(checked: boolean | 'indeterminate') {
	selected.value = checked === true ? (files.value ?? []).map(file => file.name) : []
}

async function send(list: ImportItem[], dryRun: boolean) {
	await run(provider.value, list, dryRun)
	emit('finished')
}
</script>

<template>
	<UModal
		v-model:open="open"
		:title="$t('imports.create')"
		:description="$t('imports.intro')"
		:dismissible="!running"
		:close="!running"
		:ui="{ content: 'max-w-2xl' }"
	>
		<template #body>
			<UAlert v-if="formatsError" color="error" variant="subtle" role="alert" :description="$t('imports.formatsFailed')" />
			<USkeleton v-else-if="!formats" class="h-40 rounded-xl" />

			<div v-else-if="!started" class="space-y-5">
				<UFormField :label="$t('imports.provider')" name="provider" :help="format?.format_label ?? undefined">
					<USelect v-model="provider" :items="formats.map(entry => ({ label: entry.name, value: entry.provider }))" class="w-full" />
				</UFormField>

				<UTabs v-if="format?.has_history_files" v-model="origin" :items="originTabs" :content="false" class="w-full" />

				<template v-if="fromSource">
					<div v-if="filesFailed" class="space-y-3">
						<UAlert color="error" variant="subtle" role="alert" :description="$t('imports.listFailed')" />
						<UButton color="neutral" variant="soft" icon="i-lucide-refresh-cw" @click="loadFiles">
							{{ $t('common.refresh') }}
						</UButton>
					</div>
					<USkeleton v-else-if="!files" class="h-40 rounded-xl" />
					<fieldset v-else class="space-y-3">
						<legend class="sr-only">
							{{ $t('imports.quarters') }}
						</legend>
						<UCheckbox :model-value="allSelected" :label="$t('imports.selectAll', { count: files.length })" @update:model-value="selectAll" />
						<div class="grid max-h-72 grid-cols-2 gap-2 overflow-y-auto border-t border-default pt-3 sm:grid-cols-4">
							<UCheckbox
								v-for="file in files"
								:key="file.name"
								:model-value="selected.includes(file.name)"
								:label="$t('imports.quarter', { quarter: quarterName(file), year: file.year })"
								@update:model-value="checked => selected = toggled(selected, file.name, checked === true)"
							/>
						</div>
					</fieldset>
				</template>
				<div v-else class="space-y-2">
					<UFileUpload v-model="uploads" multiple layout="list" :file-image="false" :label="$t('imports.dropFiles')" :description="$t('imports.dropHelp')" class="w-full" />
					<UButton v-if="format?.format_url" :to="format.format_url" target="_blank" rel="noopener noreferrer" color="neutral" variant="link" icon="i-lucide-external-link" class="px-0">
						{{ $t('imports.officialPage') }}
					</UButton>
				</div>
			</div>

			<div v-else class="space-y-4">
				<p class="text-sm text-muted" role="status">
					{{ running ? $t('imports.progress', { done: finished, total: items.length }) : $t(ready.length ? 'imports.reviewHelp' : 'imports.nothingLeft') }}
				</p>
				<UAlert v-if="!running && toOverwrite" color="warning" variant="subtle" icon="i-lucide-triangle-alert" :description="$t('imports.overwrites', { count: toOverwrite })" />
				<ul class="max-h-96 divide-y divide-default overflow-y-auto text-sm">
					<li v-for="item in items" :key="item.name" class="space-y-1 py-3">
						<div class="flex items-center justify-between gap-3">
							<span class="min-w-0 break-words font-medium text-highlighted">{{ item.label }}</span>
							<UIcon v-if="outcomes[item.name]?.running" name="i-lucide-loader-circle" class="size-5 shrink-0 animate-spin text-muted" />
							<UBadge v-else-if="outcomes[item.name]?.error" color="error" variant="subtle" size="sm">
								{{ $t('imports.failed') }}
							</UBadge>
							<ImportStatusBadge v-else-if="outcomes[item.name]?.imported" :status="outcomes[item.name]!.imported!.status" />
							<UBadge v-else-if="isUpToDate(outcomes[item.name]?.validated)" color="neutral" variant="subtle" size="sm">
								{{ $t('imports.upToDate') }}
							</UBadge>
							<UBadge v-else-if="outcomes[item.name]?.validated" :color="canImport(outcomes[item.name]?.validated) ? 'info' : 'error'" variant="subtle" size="sm">
								{{ $t(canImport(outcomes[item.name]?.validated) ? 'imports.ready' : 'imports.unusable') }}
							</UBadge>
						</div>
						<p v-if="outcomes[item.name]?.error" class="text-error">
							{{ $t(outcomes[item.name]!.error!) }}
						</p>
						<template v-for="job in [outcomes[item.name]?.imported ?? outcomes[item.name]?.validated]" :key="job?.id">
							<template v-if="job && !outcomes[item.name]?.running">
								<ImportCounts :job="job" />
								<ImportChangeList :job="job" />
								<ImportErrorList :job="job" />
							</template>
						</template>
					</li>
				</ul>
			</div>
		</template>
		<template #footer>
			<div class="flex w-full flex-wrap justify-end gap-2">
				<UButton v-if="started" color="neutral" variant="ghost" :disabled="running" @click="clear">
					{{ $t('imports.chooseOthers') }}
				</UButton>
				<UButton color="neutral" variant="ghost" :disabled="running" @click="open = false">
					{{ $t(started ? 'imports.close' : 'common.cancel') }}
				</UButton>
				<UButton v-if="!started" icon="i-lucide-search-check" :disabled="!items.length" @click="send(items, true)">
					{{ $t('imports.validate') }}
				</UButton>
				<UButton v-else-if="running || ready.length" icon="i-lucide-database" :loading="running" @click="send(ready, false)">
					{{ running ? $t('imports.processing') : $t('imports.import', { count: ready.length }) }}
				</UButton>
			</div>
		</template>
	</UModal>
</template>
