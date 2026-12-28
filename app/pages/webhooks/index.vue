<script setup lang="ts">
import type { Webhook } from '#shared/types/admin'

definePageMeta({ action: 'webhooks:read' })
const { t } = useI18n()
useHead({ title: () => t('nav.webhooks') })

const { eventLabel } = useApiTexts()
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
		<PageHeader :title="$t('nav.webhooks')" :description="$t('webhooks.description')">
			<UButton v-if="can('webhooks:create')" icon="i-lucide-plus" @click="creating = true">
				{{ $t('webhooks.create') }}
			</UButton>
		</PageHeader>

		<UAlert v-if="error" color="error" variant="subtle" role="alert" :description="$t('webhooks.loadFailed')" />
		<USkeleton v-else-if="!webhooks" class="h-48 rounded-2xl" />
		<div v-else-if="!webhooks.length" class="rounded-2xl border border-default bg-default px-5 py-12 text-center text-sm text-muted">
			<UIcon name="i-lucide-webhook" class="mx-auto mb-2 block size-8 text-dimmed" />
			{{ $t('webhooks.empty') }}
		</div>
		<div v-else class="overflow-hidden rounded-2xl border border-default bg-default">
			<!-- Small screens: one tappable card per webhook instead of a wide table. -->
			<ul class="divide-y divide-default text-sm md:hidden">
				<li v-for="webhook in webhooks" :key="webhook.id">
					<NuxtLink :to="`/webhooks/${webhook.id}`" class="flex items-center gap-3 px-5 py-4 hover:bg-elevated/50">
						<div class="min-w-0 flex-1 space-y-1">
							<p class="break-words font-medium text-highlighted">
								{{ webhook.name }}
							</p>
							<p class="break-all text-xs text-muted">
								{{ webhook.url }}
							</p>
							<p class="text-xs text-muted">
								{{ $t('webhooks.eventList', { events: webhook.events.map(eventLabel).join(', ') || $t('common.all') }) }}
							</p>
							<WebhookStatusBadge :active="webhook.is_active" />
						</div>
						<UIcon name="i-lucide-chevron-right" class="size-5 shrink-0 text-dimmed" />
					</NuxtLink>
				</li>
			</ul>
			<table class="hidden w-full text-sm md:table">
				<thead class="border-b border-default text-left text-xs uppercase tracking-wide text-dimmed">
					<tr>
						<th class="px-5 py-3 font-semibold">
							{{ $t('webhooks.webhook') }}
						</th>
						<th class="px-5 py-3 font-semibold">
							{{ $t('webhooks.events') }}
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
							{{ webhook.events.map(eventLabel).join(', ') || $t('common.all') }}
						</td>
						<td class="px-5 py-3">
							<WebhookStatusBadge :active="webhook.is_active" />
						</td>
						<td class="px-5 py-3 text-right">
							<UButton :to="`/webhooks/${webhook.id}`" color="neutral" variant="ghost" icon="i-lucide-eye" size="sm" :aria-label="$t('common.view', { name: webhook.name })" />
						</td>
					</tr>
				</tbody>
			</table>
		</div>

		<WebhookForm v-model:open="creating" @created="refresh()" />
	</div>
</template>
