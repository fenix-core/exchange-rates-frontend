<script setup lang="ts">
import type { Webhook, WebhookDelivery, WebhookTestResult } from '#shared/types/admin'

definePageMeta({ action: 'webhooks:read' })

const route = useRoute('webhooks-id')
const api = useApi()
const toast = useToast()
const { t } = useI18n()
const { formatDateTime } = useFormat()
const { eventLabel } = useApiTexts()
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
useHead({ title: () => webhook.value?.name ?? t('webhooks.webhook') })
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
		toast.add({ title: t('webhooks.testFailed'), color: 'error' })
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
	return [result.response_code && t('webhooks.httpResponse', { code: result.response_code }), result.error, result.response_body].filter(Boolean).join(' · ')
})

const confirming = ref(false)
async function deactivate() {
	if (await save(url, undefined, t('webhooks.deactivated'), 'DELETE')) {
		confirming.value = false
		testResult.value = null
		await refresh()
	}
}
</script>

<template>
	<div class="space-y-5">
		<UButton to="/webhooks" color="neutral" variant="ghost" icon="i-lucide-arrow-left" size="sm">
			{{ $t('nav.webhooks') }}
		</UButton>

		<UAlert
			v-if="error"
			color="error"
			variant="subtle"
			role="alert"
			:description="$t(error.statusCode === 404 ? 'webhooks.notFound' : 'webhooks.webhookFailed')"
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
							{{ $t('webhooks.test') }}
						</UButton>
						<UButton v-if="canDeactivate" color="error" variant="soft" icon="i-lucide-power-off" @click="confirming = true">
							{{ $t('webhooks.deactivate') }}
						</UButton>
					</div>
				</div>
				<UAlert
					v-if="testResult"
					class="mt-4 break-words"
					:color="testResult.success ? 'success' : 'error'"
					variant="subtle"
					role="status"
					:title="$t(testResult.success ? 'webhooks.testAccepted' : 'webhooks.testRejected')"
					:description="testMessage"
				/>
				<dl class="mt-6 grid gap-4 text-sm sm:grid-cols-2 lg:grid-cols-4">
					<div>
						<dt class="text-xs font-semibold uppercase tracking-wide text-dimmed">
							{{ $t('webhooks.events') }}
						</dt>
						<dd>{{ webhook.events.map(eventLabel).join(', ') || $t('common.all') }}</dd>
					</div>
					<div>
						<dt class="text-xs font-semibold uppercase tracking-wide text-dimmed">
							{{ $t('webhooks.providers') }}
						</dt>
						<dd>{{ webhook.providers.join(', ') || $t('common.all') }}</dd>
					</div>
					<div>
						<dt class="text-xs font-semibold uppercase tracking-wide text-dimmed">
							{{ $t('webhooks.currencies') }}
						</dt>
						<dd>{{ webhook.currencies.join(', ') || $t('webhooks.allCurrencies') }}</dd>
					</div>
					<div>
						<dt class="text-xs font-semibold uppercase tracking-wide text-dimmed">
							{{ $t('webhooks.created') }}
						</dt>
						<dd>{{ formatDateTime(webhook.created_at) }}</dd>
					</div>
				</dl>
			</section>

			<section class="overflow-hidden rounded-2xl border border-default bg-default">
				<div class="flex flex-wrap items-center justify-between gap-4 border-b border-default px-6 py-4">
					<div>
						<h2 class="font-bold text-highlighted">
							{{ $t('deliveries.title') }}
						</h2>
						<p class="text-xs text-muted">
							{{ $t('deliveries.description') }}
						</p>
					</div>
					<UButton color="neutral" variant="ghost" icon="i-lucide-refresh-cw" :loading="status === 'pending'" @click="refresh()">
						{{ $t('common.refresh') }}
					</UButton>
				</div>
				<p v-if="!data?.deliveries.length" class="px-6 py-12 text-center text-sm text-muted">
					{{ $t('deliveries.empty') }}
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
									{{ $t(DELIVERY_RESULT[delivery.result].label) }}
								</UBadge>
							</div>
							<p class="text-xs text-muted">
								{{ $t('deliveries.summary', { date: formatDateTime(delivery.delivered_at ?? delivery.created_at), attempts: delivery.attempts }) }}<template v-if="delivery.last_response_code">
									· HTTP {{ delivery.last_response_code }}
								</template>
							</p>
							<p v-if="delivery.last_error" class="break-words text-xs text-muted">
								{{ delivery.last_error }}
							</p>
							<p v-if="delivery.result === 'retrying'" class="text-xs text-muted">
								{{ $t('deliveries.next', { date: formatDateTime(delivery.next_attempt_at) }) }}
							</p>
						</li>
					</ul>
					<table class="hidden w-full text-sm xl:table">
						<thead class="border-b border-default text-left text-xs uppercase tracking-wide text-dimmed">
							<tr>
								<th class="px-6 py-3 font-semibold">
									{{ $t('deliveries.event') }}
								</th>
								<th class="px-6 py-3 font-semibold">
									{{ $t('deliveries.result') }}
								</th>
								<th class="px-6 py-3 font-semibold">
									{{ $t('deliveries.attempts') }}
								</th>
								<th class="px-6 py-3 font-semibold">
									{{ $t('deliveries.response') }}
								</th>
								<th class="px-6 py-3 font-semibold">
									{{ $t('deliveries.date') }}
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
										{{ $t(DELIVERY_RESULT[delivery.result].label) }}
									</UBadge>
									<p v-if="delivery.result === 'retrying'" class="mt-1 whitespace-nowrap text-xs text-muted">
										{{ $t('deliveries.next', { date: formatDateTime(delivery.next_attempt_at) }) }}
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

		<UModal v-model:open="confirming" :title="$t('webhooks.deactivateTitle')" :description="webhook?.name">
			<template #body>
				{{ $t('webhooks.deactivateWarning') }}
			</template>
			<template #footer>
				<div class="flex w-full justify-end gap-2">
					<UButton color="neutral" variant="ghost" @click="confirming = false">
						{{ $t('common.cancel') }}
					</UButton>
					<UButton color="error" :loading="saving" @click="deactivate">
						{{ $t('webhooks.deactivate') }}
					</UButton>
				</div>
			</template>
		</UModal>
	</div>
</template>
