<script setup lang="ts">
import type { NotificationPolicy } from '#shared/types/admin'

definePageMeta({ action: 'notifications:read' })
const { t } = useI18n()
useHead({ title: () => t('nav.policy') })

const api = useApi()
const { channelLabel, eventLabel, eventDescription } = useApiTexts()
const { can } = usePermissions()
const { saving, save } = useSave()
const canEdit = can('notifications:write')

const { data: policy, error, refresh } = useAsyncData('notification-policy', async () =>
	(await api<{ data: NotificationPolicy }>('/api/admin/notification-policy')).data)

const channels = ref<string[]>([])
const events = ref<string[]>([])
watch(policy, (value) => {
	channels.value = [...value?.global.channels ?? []]
	events.value = [...value?.global.events ?? []]
}, { immediate: true })

// Channels this server can deliver to, plus any already configured.
const shownChannels = computed(() => policy.value?.known_channels.filter(channel =>
	policy.value?.available_channels.includes(channel) || policy.value?.global.channels?.includes(channel)) ?? [])

const same = (a: string[], b: string[] = []) => [...a].sort().join() === [...b].sort().join()
const changed = computed(() => !same(channels.value, policy.value?.global.channels) || !same(events.value, policy.value?.global.events))

async function submit() {
	if (await save('/api/admin/notification-policy', { channels: channels.value, events: events.value }, t('policy.saved'))) {
		await refresh()
	}
}
</script>

<template>
	<div class="space-y-5">
		<PageHeader :title="$t('nav.policy')" :description="$t('policy.description')">
			<UButton v-if="canEdit" icon="i-lucide-save" :disabled="!changed" :loading="saving" @click="submit">
				{{ $t('common.save') }}
			</UButton>
		</PageHeader>
		<UAlert v-if="error" color="error" variant="subtle" role="alert" :description="$t('policy.loadFailed')" />
		<USkeleton v-else-if="!policy" class="h-48 rounded-2xl" />
		<template v-else>
			<UAlert
				v-if="!channels.length || !events.length"
				color="warning"
				variant="subtle"
				icon="i-lucide-triangle-alert"
				:description="$t('policy.nothingSent')"
			/>
			<div class="grid gap-4 lg:grid-cols-2">
				<section class="rounded-2xl border border-default bg-default p-6">
					<h2 class="mb-4 font-bold text-highlighted">
						{{ $t('policy.channels') }}
					</h2>
					<div class="space-y-4">
						<USwitch
							v-for="channel in shownChannels"
							:key="channel"
							:model-value="channels.includes(channel)"
							:label="channelLabel(channel)"
							:description="policy.available_channels.includes(channel) ? undefined : $t('policy.channelUnavailable')"
							:disabled="!canEdit || saving"
							@update:model-value="checked => channels = toggled(channels, channel, checked)"
						/>
					</div>
				</section>
				<section class="rounded-2xl border border-default bg-default p-6">
					<h2 class="mb-4 font-bold text-highlighted">
						{{ $t('webhooks.events') }}
					</h2>
					<div class="space-y-4">
						<USwitch
							v-for="event in policy.known_events"
							:key="event"
							:model-value="events.includes(event)"
							:label="eventLabel(event)"
							:description="eventDescription(event)"
							:disabled="!canEdit || saving"
							@update:model-value="checked => events = toggled(events, event, checked)"
						/>
					</div>
				</section>
			</div>
		</template>
	</div>
</template>
