<script setup lang="ts">
import type { Plan } from '#shared/types/admin'

definePageMeta({ action: 'plans:read' })
const { t } = useI18n()
useHead({ title: () => t('nav.plans') })

const api = useApi()
const { formatQuota } = useFormat()
const { can } = usePermissions()
const { saving, save } = useSave()
const { data: plans, error, refresh } = useAsyncData('plans', async () => (await api<{ data: Plan[] }>('/api/admin/plans')).data)

const editing = ref<Plan | null>(null)
const form = reactive<{ daily: number | null | undefined, monthly: number | null | undefined, trialDays: number | undefined }>({ daily: null, monthly: null, trialDays: 0 })
const isValid = computed(() => form.daily !== undefined && form.monthly !== undefined && form.trialDays !== undefined)

function edit(plan: Plan) {
	form.daily = plan.daily_quota
	form.monthly = plan.monthly_quota
	form.trialDays = plan.trial_days
	editing.value = plan
}

async function submit() {
	if (!editing.value) {
		return
	}
	const body = { daily_quota: form.daily, monthly_quota: form.monthly, trial_days: form.trialDays }
	if (await save(`/api/admin/plans/${editing.value.code}`, body, t('plans.saved'))) {
		editing.value = null
		await refresh()
	}
}
</script>

<template>
	<div class="space-y-5">
		<PageHeader :title="$t('nav.plans')" :description="$t('plans.description')" />
		<UAlert v-if="error" color="error" variant="subtle" role="alert" :description="$t('plans.loadFailed')" />
		<div v-else class="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
			<USkeleton v-if="!plans" class="h-56 rounded-2xl" />
			<section v-for="plan in plans" :key="plan.code" class="flex flex-col rounded-2xl border border-default bg-default p-6">
				<div class="flex items-start justify-between gap-3">
					<div>
						<h2 class="text-lg font-bold text-highlighted">
							{{ plan.name }}
						</h2>
						<p class="text-xs text-dimmed">
							{{ plan.code }}
						</p>
					</div>
					<UBadge v-if="plan.is_default" variant="subtle" size="sm">
						{{ $t('plans.default') }}
					</UBadge>
				</div>
				<dl class="my-5 flex-1 space-y-2 text-sm">
					<div class="flex justify-between gap-4">
						<dt class="text-muted">
							{{ $t('limits.daily') }}
						</dt>
						<dd class="font-medium">
							{{ formatQuota(plan.daily_quota) }}
						</dd>
					</div>
					<div class="flex justify-between gap-4">
						<dt class="text-muted">
							{{ $t('limits.monthly') }}
						</dt>
						<dd class="font-medium">
							{{ formatQuota(plan.monthly_quota) }}
						</dd>
					</div>
					<div class="flex justify-between gap-4">
						<dt class="text-muted">
							{{ $t('plans.trialDays') }}
						</dt>
						<dd class="font-medium">
							{{ plan.trial_days }}
						</dd>
					</div>
					<div v-if="plan.price_usd !== null" class="flex justify-between gap-4">
						<dt class="text-muted">
							{{ $t('plans.price') }}
						</dt>
						<dd class="font-medium">
							{{ plan.price_usd }} USD
						</dd>
					</div>
				</dl>
				<UButton v-if="can('plans:write')" block color="neutral" variant="soft" icon="i-lucide-pencil" @click="edit(plan)">
					{{ $t('limits.edit') }}
				</UButton>
			</section>
		</div>

		<UModal
			:open="editing !== null"
			:title="$t('plans.edit', { name: editing?.name })"
			:description="$t('plans.editDescription')"
			@update:open="open => { if (!open) editing = null }"
		>
			<template #body>
				<form id="plan-limits" class="space-y-6" @submit.prevent="submit">
					<QuotaField v-model="form.daily" :label="$t('limits.daily')" :null-label="$t('limits.unlimited')" :suggested="editing?.daily_quota ?? 1000" />
					<QuotaField v-model="form.monthly" :label="$t('limits.monthly')" :null-label="$t('limits.unlimited')" :suggested="editing?.monthly_quota ?? 10000" />
					<UFormField :label="$t('plans.trialDays')" name="trial-days" :help="$t('plans.trialHelp')">
						<UInputNumber
							:model-value="form.trialDays"
							:min="0"
							:max="3650"
							:format-options="{ maximumFractionDigits: 0 }"
							class="w-full"
							@update:model-value="value => form.trialDays = Number.isFinite(value) ? value ?? undefined : undefined"
						/>
					</UFormField>
				</form>
			</template>
			<template #footer>
				<div class="flex w-full justify-end gap-2">
					<UButton color="neutral" variant="ghost" @click="editing = null">
						{{ $t('common.cancel') }}
					</UButton>
					<UButton type="submit" form="plan-limits" :loading="saving" :disabled="!isValid">
						{{ $t('common.save') }}
					</UButton>
				</div>
			</template>
		</UModal>
	</div>
</template>
