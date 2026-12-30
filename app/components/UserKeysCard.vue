<script setup lang="ts">
import type { ApiKey } from '#shared/types/admin'

// API keys of an account and their own caps, on top of the account's limits.
defineProps<{ keys: ApiKey[] }>()
const emit = defineEmits<{ saved: [] }>()

const { t } = useI18n()
const { can } = usePermissions()
const { formatQuota, formatDateTime } = useFormat()
const { saving, save } = useSave()

const capOf = (quota: number | null | undefined) => (typeof quota === 'number' ? formatQuota(quota) : '—')

const editing = ref<ApiKey | null>(null)
const form = reactive<{ daily: number | null | undefined, monthly: number | null | undefined }>({ daily: null, monthly: null })

function edit(key: ApiKey) {
	Object.assign(form, { daily: key.daily_quota, monthly: key.monthly_quota })
	editing.value = key
}

async function submit() {
	if (editing.value && await save(`/api/admin/api-keys/${editing.value.id}/limits`, { daily_quota: form.daily, monthly_quota: form.monthly }, t('limits.saved'))) {
		editing.value = null
		emit('saved')
	}
}
</script>

<template>
	<section class="overflow-hidden rounded-2xl border border-default bg-default">
		<div class="border-b border-default px-4 py-4 sm:px-6">
			<h2 class="font-bold text-highlighted">
				{{ $t('users.apiKeys') }}
			</h2>
			<p class="text-xs text-muted">
				{{ $t('apiKeys.description') }}
			</p>
		</div>
		<div class="overflow-x-auto">
			<table class="w-full text-sm">
				<thead class="border-b border-default text-left text-xs uppercase tracking-wide text-dimmed">
					<tr>
						<th class="px-4 py-3 sm:px-6 font-semibold">
							{{ $t('apiKeys.name') }}
						</th>
						<th class="hidden md:table-cell px-4 py-3 sm:px-6 font-semibold">
							{{ $t('apiKeys.lastUsed') }}
						</th>
						<th class="px-4 py-3 sm:px-6 font-semibold">
							{{ $t('limits.daily') }}
						</th>
						<th class="px-4 py-3 sm:px-6 font-semibold">
							{{ $t('limits.monthly') }}
						</th>
						<th class="px-4 py-3 sm:px-6 text-right font-semibold">
							{{ $t('common.actions') }}
						</th>
					</tr>
				</thead>
				<tbody class="divide-y divide-default">
					<tr v-if="!keys.length">
						<td colspan="5" class="px-6 py-10 text-center text-muted">
							<UIcon name="i-lucide-key-round" class="mx-auto mb-2 block size-7 text-dimmed" />
							{{ $t('apiKeys.empty') }}
						</td>
					</tr>
					<tr v-for="key in keys" :key="key.id" class="hover:bg-elevated/50">
						<td class="px-4 py-3 sm:px-6">
							<p class="font-semibold text-highlighted">
								{{ key.name }}
							</p>
							<div class="mt-1 flex flex-wrap items-center gap-2">
								<code class="text-xs text-muted">{{ key.prefix }}</code>
								<UBadge :color="API_KEY_STATUS[key.status].color" variant="subtle" size="sm">
									{{ $t(API_KEY_STATUS[key.status].label) }}
								</UBadge>
							</div>
						</td>
						<td class="hidden whitespace-nowrap px-4 py-3 text-muted sm:px-6 md:table-cell">
							{{ formatDateTime(key.last_used_at) }}
						</td>
						<td class="px-4 py-3 sm:px-6">
							{{ capOf(key.daily_quota) }}
						</td>
						<td class="px-4 py-3 sm:px-6">
							{{ capOf(key.monthly_quota) }}
						</td>
						<td class="px-4 py-3 text-right sm:px-6">
							<UTooltip v-if="can('users:key_limits') && canEditKeyLimits(key)" :text="$t('limits.edit')">
								<UButton color="neutral" variant="ghost" icon="i-lucide-pencil" size="sm" :aria-label="$t('apiKeys.editNamed', { name: key.name })" @click="edit(key)" />
							</UTooltip>
						</td>
					</tr>
				</tbody>
			</table>
		</div>

		<UModal
			:open="editing !== null"
			:title="$t('limits.edit')"
			:description="editing?.name"
			@update:open="open => { if (!open) editing = null }"
		>
			<template #body>
				<form id="key-limits" class="space-y-6" @submit.prevent="submit">
					<QuotaField v-model="form.daily" :label="$t('limits.daily')" :null-label="$t('apiKeys.noCap')" :suggested="1000" />
					<QuotaField v-model="form.monthly" :label="$t('limits.monthly')" :null-label="$t('apiKeys.noCap')" :suggested="10000" />
				</form>
			</template>
			<template #footer>
				<div class="flex w-full justify-end gap-2">
					<UButton color="neutral" variant="ghost" @click="editing = null">
						{{ $t('common.cancel') }}
					</UButton>
					<UButton type="submit" form="key-limits" :loading="saving" :disabled="form.daily === undefined || form.monthly === undefined">
						{{ $t('common.save') }}
					</UButton>
				</div>
			</template>
		</UModal>
	</section>
</template>
