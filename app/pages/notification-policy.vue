<script setup lang="ts">
import type { NotificationPolicy } from '#shared/types/admin'

definePageMeta({ action: 'notifications:read' })
useHead({ title: 'Canales y eventos' })

const api = useApi()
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
	if (await save('/api/admin/notification-policy', { channels: channels.value, events: events.value }, 'Notificaciones actualizadas')) {
		await refresh()
	}
}
</script>

<template>
	<div class="space-y-5">
		<PageHeader title="Canales y eventos" description="Qué eventos se notifican y por dónde. Se aplica a todos los proveedores sin configuración propia.">
			<UButton v-if="canEdit" icon="i-lucide-save" :disabled="!changed" :loading="saving" @click="submit">
				Guardar
			</UButton>
		</PageHeader>
		<UAlert v-if="error" color="error" variant="subtle" role="alert" description="No se pudo cargar la configuración. Intenta de nuevo." />
		<USkeleton v-else-if="!policy" class="h-48 rounded-2xl" />
		<template v-else>
			<UAlert
				v-if="!channels.length || !events.length"
				color="warning"
				variant="subtle"
				icon="i-lucide-triangle-alert"
				description="Sin canales o sin eventos marcados no se envía ninguna notificación."
			/>
			<div class="grid gap-4 lg:grid-cols-2">
				<section class="rounded-2xl border border-default bg-default p-6">
					<h2 class="mb-4 font-bold text-highlighted">
						Canales
					</h2>
					<div class="space-y-4">
						<UCheckbox
							v-for="channel in shownChannels"
							:key="channel"
							:model-value="channels.includes(channel)"
							:label="channelLabel(channel)"
							:description="policy.available_channels.includes(channel) ? undefined : 'No disponible en este servidor.'"
							:disabled="!canEdit || saving"
							@update:model-value="checked => channels = toggled(channels, channel, checked === true)"
						/>
					</div>
				</section>
				<section class="rounded-2xl border border-default bg-default p-6">
					<h2 class="mb-4 font-bold text-highlighted">
						Eventos
					</h2>
					<div class="space-y-4">
						<UCheckbox
							v-for="event in policy.known_events"
							:key="event"
							:model-value="events.includes(event)"
							:label="eventLabel(event)"
							:description="EVENT_TEXTS[event]?.description"
							:disabled="!canEdit || saving"
							@update:model-value="checked => events = toggled(events, event, checked === true)"
						/>
					</div>
				</section>
			</div>
		</template>
	</div>
</template>
