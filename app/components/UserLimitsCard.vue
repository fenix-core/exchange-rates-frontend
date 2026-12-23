<script setup lang="ts">
import type { Plan, UserLimits } from '#shared/types/admin'

const props = defineProps<{ userId: string, limits: UserLimits }>()
const emit = defineEmits<{ saved: [] }>()

const api = useApi()
const { can } = usePermissions()
const { saving, save } = useSave()

// Saving replaces every limit, so the plan is needed to tell which values are
// the user's own. Without `billing:read` the card is read-only.
const canReadPlans = can('billing:read')
const { data: plans, error } = useAsyncData('user-plans', async () =>
	canReadPlans ? (await api<{ data: Plan[] }>('/api/admin/plans')).data : null)
const plan = computed(() => plans.value?.find(({ code }) => code === props.limits.plan_code))
const canEdit = computed(() => can('users:write') && plan.value !== undefined)

const inTrial = computed(() => props.limits.trial_ends_at !== null && new Date(props.limits.trial_ends_at) > new Date())

const open = ref(false)
const form = reactive<{ daily: number | null | undefined, monthly: number | null | undefined, trialEnds: string }>({ daily: null, monthly: null, trialEnds: '' })

function edit() {
	form.daily = ownQuota(props.limits.daily_quota, plan.value?.daily_quota ?? null)
	form.monthly = ownQuota(props.limits.monthly_quota, plan.value?.monthly_quota ?? null)
	form.trialEnds = toDateInput(props.limits.trial_ends_at)
	open.value = true
}

async function submit() {
	const body = {
		daily_quota: form.daily,
		monthly_quota: form.monthly,
		trial_ends_at: trialEndFromInput(form.trialEnds, props.limits.trial_ends_at),
	}
	if (await save(`/api/admin/users/${props.userId}/limits`, body, 'Límites actualizados')) {
		open.value = false
		emit('saved')
	}
}

function origin(effective: number | null, planQuota: number | null | undefined): string {
	if (planQuota === undefined) {
		return ''
	}
	return ownQuota(effective, planQuota) === null ? 'Según el plan' : 'Límite propio'
}
</script>

<template>
	<section class="rounded-2xl border border-default bg-default p-6">
		<div class="flex flex-wrap items-center justify-between gap-4">
			<div>
				<h2 class="font-bold text-highlighted">
					Plan y límites
				</h2>
				<p class="text-xs text-muted">
					Peticiones a la API permitidas por período.
				</p>
			</div>
			<UButton v-if="canEdit" color="neutral" variant="soft" icon="i-lucide-pencil" @click="edit">
				Editar límites
			</UButton>
		</div>
		<UAlert v-if="error" class="mt-4" color="error" variant="subtle" role="alert" description="No se pudo cargar el plan; los límites no se pueden editar ahora." />
		<dl class="mt-6 grid gap-4 text-sm sm:grid-cols-2 lg:grid-cols-4">
			<div>
				<dt class="text-xs font-semibold uppercase tracking-wide text-dimmed">
					Plan
				</dt>
				<dd>{{ limits.plan_name ?? '—' }}</dd>
			</div>
			<div>
				<dt class="text-xs font-semibold uppercase tracking-wide text-dimmed">
					Límite diario
				</dt>
				<dd>{{ formatQuota(limits.daily_quota) }}</dd>
				<dd class="text-xs text-muted">
					{{ origin(limits.daily_quota, plan?.daily_quota) }}
				</dd>
			</div>
			<div>
				<dt class="text-xs font-semibold uppercase tracking-wide text-dimmed">
					Límite mensual
				</dt>
				<dd>{{ formatQuota(limits.monthly_quota) }}</dd>
				<dd class="text-xs text-muted">
					{{ origin(limits.monthly_quota, plan?.monthly_quota) }}
				</dd>
			</div>
			<div>
				<dt class="text-xs font-semibold uppercase tracking-wide text-dimmed">
					Fin de la prueba
				</dt>
				<dd>{{ formatDateTime(limits.trial_ends_at) }}</dd>
				<dd v-if="inTrial" class="text-xs text-success">
					En prueba: sin límites hasta esa fecha
				</dd>
			</div>
		</dl>

		<UModal v-model:open="open" title="Editar límites" description="Se aplican de inmediato a todas sus API keys.">
			<template #body>
				<form id="user-limits" class="space-y-6" @submit.prevent="submit">
					<QuotaField
						v-model="form.daily"
						label="Límite diario"
						:null-label="`Usar el del plan (${formatQuota(plan?.daily_quota ?? null)})`"
						:suggested="plan?.daily_quota ?? 1000"
					/>
					<QuotaField
						v-model="form.monthly"
						label="Límite mensual"
						:null-label="`Usar el del plan (${formatQuota(plan?.monthly_quota ?? null)})`"
						:suggested="plan?.monthly_quota ?? 10000"
					/>
					<UFormField label="Fin de la prueba" name="trial" help="Hasta el final de ese día (hora de Venezuela) no se aplican los límites. Vacío = sin prueba.">
						<UInput v-model="form.trialEnds" type="date" class="w-full" />
					</UFormField>
				</form>
			</template>
			<template #footer>
				<div class="flex w-full justify-end gap-2">
					<UButton color="neutral" variant="ghost" @click="open = false">
						Cancelar
					</UButton>
					<UButton type="submit" form="user-limits" :loading="saving" :disabled="form.daily === undefined || form.monthly === undefined">
						Guardar
					</UButton>
				</div>
			</template>
		</UModal>
	</section>
</template>
