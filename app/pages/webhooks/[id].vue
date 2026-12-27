<script setup lang="ts">
import type { Webhook, WebhookDelivery, WebhookTestResult } from '#shared/types/admin'

definePageMeta({ action: 'webhooks:read' })

const route = useRoute('webhooks-id')
const api = useApi()
const toast = useToast()
const { can } = usePermissions()
const { saving, save } = useSave()

const url = `/api/admin/webhooks/${route.params.id}`
const { data, error, status, refresh } = useAsyncData(`webhook-${route.params.id}`, async () => {
	const [webhook, deliveries] = await Promise.all([
		api<{ data: Webhook }>(url),
		api<{ data: WebhookDelivery[] }>(`${url}/deliveries`),
	])
	return { webhook: webhook.data, deliveries: deliveries.data }
})
const webhook = computed(() => data.value?.webhook)
useHead({ title: () => webhook.value?.name ?? 'Webhook' })
const canTest = computed(() => can('webhooks:test') && webhook.value?.is_active === true)
const canDeactivate = computed(() => can('webhooks:deactivate') && webhook.value?.is_active === true)

const testing = ref(false)
const testResult = ref<WebhookTestResult | null>(null)
async function sendTest() {
	testing.value = true
	testResult.value = null
	try {
		testResult.value = (await api<{ data: WebhookTestResult }>(`${url}/test`, { method: 'POST' })).data
	}
	catch {
		toast.add({ title: 'No se pudo enviar la prueba. Intenta de nuevo.', color: 'error' })
	}
	finally {
		testing.value = false
	}
}
const testMessage = computed(() => {
	const result = testResult.value
	if (!result) {
		return ''
	}
	return [result.response_code && `Respuesta HTTP ${result.response_code}`, result.error, result.response_body].filter(Boolean).join(' · ')
})

const confirming = ref(false)
async function deactivate() {
	if (await save(url, undefined, 'Webhook desactivado', 'DELETE')) {
		confirming.value = false
		testResult.value = null
		await refresh()
	}
}
</script>

<template>
	<div class="space-y-5">
		<UButton to="/webhooks" color="neutral" variant="ghost" icon="i-lucide-arrow-left" size="sm">
			Webhooks
		</UButton>

		<UAlert
			v-if="error"
			color="error"
			variant="subtle"
			role="alert"
			:description="error.statusCode === 404 ? 'Este webhook no existe.' : 'No se pudo cargar el webhook. Intenta de nuevo.'"
		/>
		<USkeleton v-else-if="!webhook" class="h-48 rounded-2xl" />

		<template v-else>
			<section class="rounded-2xl border border-default bg-default p-6">
				<div class="flex flex-wrap items-start justify-between gap-4">
					<div class="min-w-0">
						<div class="flex flex-wrap items-center gap-3">
							<h1 class="break-words text-2xl font-extrabold text-highlighted">
								{{ webhook.name }}
							</h1>
							<WebhookStatusBadge :active="webhook.is_active" />
						</div>
						<p class="mt-1 break-all text-sm text-muted">
							{{ webhook.url }}
						</p>
					</div>
					<div class="flex flex-wrap gap-2">
						<UButton v-if="canTest" color="neutral" variant="soft" icon="i-lucide-send" :loading="testing" @click="sendTest">
							Enviar prueba
						</UButton>
						<UButton v-if="canDeactivate" color="error" variant="soft" icon="i-lucide-power-off" @click="confirming = true">
							Desactivar
						</UButton>
					</div>
				</div>
				<UAlert
					v-if="testResult"
					class="mt-4 break-words"
					:color="testResult.success ? 'success' : 'error'"
					variant="subtle"
					role="status"
					:title="testResult.success ? 'El receptor aceptó la prueba' : 'El receptor no aceptó la prueba'"
					:description="testMessage"
				/>
				<dl class="mt-6 grid gap-4 text-sm sm:grid-cols-2 lg:grid-cols-4">
					<div>
						<dt class="text-xs font-semibold uppercase tracking-wide text-dimmed">
							Eventos
						</dt>
						<dd>{{ webhook.events.map(eventLabel).join(', ') || 'Todos' }}</dd>
					</div>
					<div>
						<dt class="text-xs font-semibold uppercase tracking-wide text-dimmed">
							Proveedores
						</dt>
						<dd>{{ webhook.providers.join(', ') || 'Todos' }}</dd>
					</div>
					<div>
						<dt class="text-xs font-semibold uppercase tracking-wide text-dimmed">
							Monedas
						</dt>
						<dd>{{ webhook.currencies.join(', ') || 'Todas' }}</dd>
					</div>
					<div>
						<dt class="text-xs font-semibold uppercase tracking-wide text-dimmed">
							Creado
						</dt>
						<dd>{{ formatDateTime(webhook.created_at) }}</dd>
					</div>
				</dl>
			</section>

			<section class="overflow-hidden rounded-2xl border border-default bg-default">
				<div class="flex flex-wrap items-center justify-between gap-4 border-b border-default px-6 py-4">
					<div>
						<h2 class="font-bold text-highlighted">
							Entregas
						</h2>
						<p class="text-xs text-muted">
							Últimas 100. Las pruebas no aparecen aquí.
						</p>
					</div>
					<UButton color="neutral" variant="ghost" icon="i-lucide-refresh-cw" :loading="status === 'pending'" @click="refresh()">
						Actualizar
					</UButton>
				</div>
				<p v-if="!data?.deliveries.length" class="px-6 py-12 text-center text-sm text-muted">
					Todavía no hay entregas.
				</p>
				<div v-else>
					<!-- Small screens: one card per delivery instead of a wide table. -->
					<ul class="divide-y divide-default text-sm xl:hidden">
						<li v-for="delivery in data.deliveries" :key="delivery.id" class="space-y-1 px-6 py-4">
							<div class="flex flex-wrap items-center justify-between gap-2">
								<p class="font-medium text-highlighted">
									{{ eventLabel(delivery.event_type) }}
								</p>
								<UBadge :color="DELIVERY_RESULT[delivery.result].color" variant="subtle" size="sm">
									{{ DELIVERY_RESULT[delivery.result].label }}
								</UBadge>
							</div>
							<p class="text-xs text-muted">
								{{ formatDateTime(delivery.delivered_at ?? delivery.created_at) }} · Intentos: {{ delivery.attempts }}<template v-if="delivery.last_response_code">
									· HTTP {{ delivery.last_response_code }}
								</template>
							</p>
							<p v-if="delivery.last_error" class="break-words text-xs text-muted">
								{{ delivery.last_error }}
							</p>
							<p v-if="delivery.result === 'retrying'" class="text-xs text-muted">
								Próximo: {{ formatDateTime(delivery.next_attempt_at) }}
							</p>
						</li>
					</ul>
					<table class="hidden w-full text-sm xl:table">
						<thead class="border-b border-default text-left text-xs uppercase tracking-wide text-dimmed">
							<tr>
								<th class="px-6 py-3 font-semibold">
									Evento
								</th>
								<th class="px-6 py-3 font-semibold">
									Resultado
								</th>
								<th class="px-6 py-3 font-semibold">
									Intentos
								</th>
								<th class="px-6 py-3 font-semibold">
									Respuesta
								</th>
								<th class="px-6 py-3 font-semibold">
									Fecha
								</th>
							</tr>
						</thead>
						<tbody class="divide-y divide-default">
							<tr v-for="delivery in data.deliveries" :key="delivery.id">
								<td class="px-6 py-3">
									{{ eventLabel(delivery.event_type) }}
								</td>
								<td class="px-6 py-3">
									<UBadge :color="DELIVERY_RESULT[delivery.result].color" variant="subtle" size="sm">
										{{ DELIVERY_RESULT[delivery.result].label }}
									</UBadge>
									<p v-if="delivery.result === 'retrying'" class="mt-1 whitespace-nowrap text-xs text-muted">
										Próximo: {{ formatDateTime(delivery.next_attempt_at) }}
									</p>
								</td>
								<td class="px-6 py-3">
									{{ delivery.attempts }}
								</td>
								<td class="max-w-72 px-6 py-3">
									<p>{{ delivery.last_response_code ? `HTTP ${delivery.last_response_code}` : '—' }}</p>
									<p v-if="delivery.last_error" class="truncate text-xs text-muted" :title="delivery.last_error">
										{{ delivery.last_error }}
									</p>
								</td>
								<td class="whitespace-nowrap px-6 py-3 text-muted">
									{{ formatDateTime(delivery.delivered_at ?? delivery.created_at) }}
								</td>
							</tr>
						</tbody>
					</table>
				</div>
			</section>
		</template>

		<UModal v-model:open="confirming" title="Desactivar webhook" :description="webhook?.name">
			<template #body>
				Dejará de recibir eventos y no se puede reactivar: tendrías que crear otro, con un secreto nuevo. El historial de entregas se conserva.
			</template>
			<template #footer>
				<div class="flex w-full justify-end gap-2">
					<UButton color="neutral" variant="ghost" @click="confirming = false">
						Cancelar
					</UButton>
					<UButton color="error" :loading="saving" @click="deactivate">
						Desactivar
					</UButton>
				</div>
			</template>
		</UModal>
	</div>
</template>
