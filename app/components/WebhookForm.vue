<script setup lang="ts">
import type { Webhook } from '#shared/types/admin'

const open = defineModel<boolean>('open', { required: true })
const emit = defineEmits<{ created: [] }>()

const api = useApi()
const toast = useToast()
const saving = ref(false)
const errorMessage = ref('')
// Shown only once: the API never returns it again.
const secret = ref('')
const form = reactive({ name: '', url: '', events: Object.keys(EVENT_TEXTS), providers: '', currencies: '' })

watch(open, (isOpen) => {
	if (isOpen) {
		Object.assign(form, { name: '', url: '', events: Object.keys(EVENT_TEXTS), providers: '', currencies: '' })
		errorMessage.value = ''
	}
	else {
		secret.value = ''
	}
})

const PROBLEMS: Record<string, string> = {
	'webhooks-unavailable': 'Los webhooks están desactivados en el servidor: falta su clave de firma.',
	'invalid-body': 'La API rechazó los datos. Revisa la URL y los filtros.',
}

function validate(): string {
	if (!form.name.trim()) {
		return 'Escribe un nombre.'
	}
	if (!isWebhookUrl(form.url)) {
		return 'La URL debe empezar por https:// y no incluir usuario ni contraseña.'
	}
	if (!form.events.length) {
		return 'Activa al menos un evento.'
	}
	if ([form.providers, form.currencies].some(text => parseCodes(text).length > MAX_FILTER_ITEMS)) {
		return `Cada filtro admite ${MAX_FILTER_ITEMS} códigos como máximo.`
	}
	return ''
}

async function submit() {
	errorMessage.value = validate()
	if (errorMessage.value) {
		return
	}
	saving.value = true
	try {
		const created = await api<{ data: Webhook, secret: string }>('/api/admin/webhooks', {
			method: 'POST',
			body: {
				name: form.name.trim(),
				url: form.url.trim(),
				events: eventsFilter(form.events),
				providers: parseCodes(form.providers),
				currencies: parseCodes(form.currencies),
			},
		})
		secret.value = created.secret
		emit('created')
	}
	catch (error) {
		errorMessage.value = PROBLEMS[apiProblemCode(error) ?? ''] ?? 'No se pudo crear el webhook. Intenta de nuevo.'
	}
	finally {
		saving.value = false
	}
}

async function copySecret() {
	try {
		await navigator.clipboard.writeText(secret.value)
		toast.add({ title: 'Secreto copiado', color: 'success' })
	}
	catch {
		toast.add({ title: 'No se pudo copiar. Selecciona el texto y cópialo a mano.', color: 'warning' })
	}
}
</script>

<template>
	<UModal
		v-model:open="open"
		:title="secret ? 'Webhook creado' : 'Nuevo webhook'"
		:description="secret ? 'Guarda el secreto de firma ahora: no se volverá a mostrar.' : 'La API enviará un POST firmado a esta dirección con cada evento.'"
		:dismissible="!secret && !saving"
		:close="!secret && !saving"
	>
		<template #body>
			<div v-if="secret" class="space-y-4">
				<div class="flex gap-2">
					<UInput :model-value="secret" readonly aria-label="Secreto de firma" class="flex-1 font-mono" />
					<UButton color="neutral" variant="soft" icon="i-lucide-copy" @click="copySecret">
						Copiar
					</UButton>
				</div>
				<p class="text-sm text-muted">
					El receptor debe comprobar que la cabecera <code>X-Signature</code> sea <code>sha256=</code> seguido del HMAC-SHA256 de <code>{X-Timestamp}.{cuerpo}</code> con este secreto.
				</p>
			</div>
			<form v-else id="webhook-form" class="space-y-5" novalidate @submit.prevent="submit">
				<UAlert v-if="errorMessage" color="error" variant="subtle" role="alert" :description="errorMessage" />
				<UFormField label="Nombre" name="name">
					<UInput v-model="form.name" :maxlength="MAX_WEBHOOK_NAME" class="w-full" />
				</UFormField>
				<UFormField label="URL" name="url">
					<UInput v-model="form.url" type="url" placeholder="https://" class="w-full" />
				</UFormField>
				<fieldset class="space-y-2">
					<legend class="mb-2 text-sm font-medium">
						Eventos
					</legend>
					<USwitch
						v-for="(texts, event) in EVENT_TEXTS"
						:key="event"
						:model-value="form.events.includes(event)"
						:label="texts.label"
						@update:model-value="checked => form.events = toggled(form.events, event, checked)"
					/>
					<p class="text-sm text-muted">
						Con todos activados también recibirá los eventos que se agreguen más adelante.
					</p>
				</fieldset>
				<UFormField label="Proveedores" name="providers" help="Códigos separados por comas, como ve_bcv. Vacío = todos. La API no avisa si un código no existe.">
					<UInput v-model="form.providers" class="w-full" />
				</UFormField>
				<UFormField label="Monedas" name="currencies" help="Códigos separados por comas, como VES. Vacío = todas.">
					<UInput v-model="form.currencies" class="w-full" />
				</UFormField>
			</form>
		</template>
		<template #footer>
			<div class="flex w-full justify-end gap-2">
				<UButton v-if="secret" @click="open = false">
					Ya lo guardé
				</UButton>
				<template v-else>
					<UButton color="neutral" variant="ghost" :disabled="saving" @click="open = false">
						Cancelar
					</UButton>
					<UButton type="submit" form="webhook-form" :loading="saving">
						Crear
					</UButton>
				</template>
			</div>
		</template>
	</UModal>
</template>
