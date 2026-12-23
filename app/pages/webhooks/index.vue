<script setup lang="ts">
import type { Webhook } from '#shared/types/admin'

definePageMeta({ action: 'webhooks:read' })
useHead({ title: 'Webhooks' })

const api = useApi()
const { can } = usePermissions()
const creating = ref(false)

const { data: webhooks, error, refresh } = useAsyncData('webhooks', async () => {
	const { data } = await api<{ data: Webhook[] }>('/api/admin/webhooks')
	return data.sort((a, b) => Number(b.is_active) - Number(a.is_active) || b.id - a.id)
})
</script>

<template>
	<div class="space-y-5">
		<PageHeader title="Webhooks" description="Direcciones que reciben los eventos de tasas y proveedores.">
			<UButton v-if="can('webhooks:create')" icon="i-lucide-plus" @click="creating = true">
				Nuevo webhook
			</UButton>
		</PageHeader>

		<UAlert v-if="error" color="error" variant="subtle" role="alert" description="No se pudieron cargar los webhooks. Intenta de nuevo." />
		<USkeleton v-else-if="!webhooks" class="h-48 rounded-2xl" />
		<div v-else-if="!webhooks.length" class="rounded-2xl border border-default bg-default px-5 py-12 text-center text-sm text-muted">
			<UIcon name="i-lucide-webhook" class="mx-auto mb-2 block size-8 text-dimmed" />
			Todavía no hay webhooks.
		</div>
		<div v-else class="overflow-x-auto rounded-2xl border border-default bg-default">
			<table class="w-full text-sm">
				<thead class="border-b border-default text-left text-xs uppercase tracking-wide text-dimmed">
					<tr>
						<th class="px-5 py-3 font-semibold">
							Webhook
						</th>
						<th class="px-5 py-3 font-semibold">
							Eventos
						</th>
						<th class="px-5 py-3 font-semibold">
							Estado
						</th>
						<th class="px-5 py-3 text-right font-semibold">
							Acciones
						</th>
					</tr>
				</thead>
				<tbody class="divide-y divide-default">
					<tr v-for="webhook in webhooks" :key="webhook.id" class="hover:bg-elevated/50">
						<td class="max-w-80 px-5 py-3">
							<p class="truncate font-medium text-highlighted">
								{{ webhook.name }}
							</p>
							<p class="truncate text-xs text-muted" :title="webhook.url">
								{{ webhook.url }}
							</p>
						</td>
						<td class="px-5 py-3">
							{{ webhook.events.map(eventLabel).join(', ') || 'Todos' }}
						</td>
						<td class="px-5 py-3">
							<WebhookStatusBadge :active="webhook.is_active" />
						</td>
						<td class="px-5 py-3 text-right">
							<UButton :to="`/webhooks/${webhook.id}`" color="neutral" variant="ghost" icon="i-lucide-eye" size="sm" :aria-label="`Ver ${webhook.name}`" />
						</td>
					</tr>
				</tbody>
			</table>
		</div>

		<WebhookForm v-model:open="creating" @created="refresh()" />
	</div>
</template>
