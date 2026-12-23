<script setup lang="ts">
import type { Plan } from '#shared/types/admin'

definePageMeta({ permission: 'billing:read' })
useHead({ title: 'Planes' })

const api = useApi()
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
	if (await save(`/api/admin/plans/${editing.value.code}`, body, 'Plan actualizado')) {
		editing.value = null
		await refresh()
	}
}
</script>

<template>
	<div class="space-y-5">
		<PageHeader title="Planes" description="Límites de peticiones y días de prueba de cada plan." />
		<UAlert v-if="error" color="error" variant="subtle" role="alert" description="No se pudieron cargar los planes. Intenta de nuevo." />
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
						Predeterminado
					</UBadge>
				</div>
				<dl class="my-5 flex-1 space-y-2 text-sm">
					<div class="flex justify-between gap-4">
						<dt class="text-muted">
							Límite diario
						</dt>
						<dd class="font-medium">
							{{ formatQuota(plan.daily_quota) }}
						</dd>
					</div>
					<div class="flex justify-between gap-4">
						<dt class="text-muted">
							Límite mensual
						</dt>
						<dd class="font-medium">
							{{ formatQuota(plan.monthly_quota) }}
						</dd>
					</div>
					<div class="flex justify-between gap-4">
						<dt class="text-muted">
							Días de prueba
						</dt>
						<dd class="font-medium">
							{{ plan.trial_days }}
						</dd>
					</div>
					<div v-if="plan.price_usd !== null" class="flex justify-between gap-4">
						<dt class="text-muted">
							Precio
						</dt>
						<dd class="font-medium">
							{{ plan.price_usd }} USD
						</dd>
					</div>
				</dl>
				<UButton v-if="can('billing:write')" block color="neutral" variant="soft" icon="i-lucide-pencil" @click="edit(plan)">
					Editar límites
				</UButton>
			</section>
		</div>

		<UModal
			:open="editing !== null"
			:title="`Editar plan ${editing?.name}`"
			description="Afecta a todos los usuarios del plan sin límites propios, en un minuto como máximo."
			@update:open="open => { if (!open) editing = null }"
		>
			<template #body>
				<form id="plan-limits" class="space-y-6" @submit.prevent="submit">
					<QuotaField v-model="form.daily" label="Límite diario" null-label="Ilimitado" :suggested="editing?.daily_quota ?? 1000" />
					<QuotaField v-model="form.monthly" label="Límite mensual" null-label="Ilimitado" :suggested="editing?.monthly_quota ?? 10000" />
					<UFormField label="Días de prueba" name="trial-days" help="Solo para cuentas nuevas. Durante la prueba no se aplican los límites.">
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
						Cancelar
					</UButton>
					<UButton type="submit" form="plan-limits" :loading="saving" :disabled="!isValid">
						Guardar
					</UButton>
				</div>
			</template>
		</UModal>
	</div>
</template>
