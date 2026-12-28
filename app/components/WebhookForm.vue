<script setup lang="ts">
import type { Webhook } from '#shared/types/admin'

const open = defineModel<boolean>('open', { required: true })
const emit = defineEmits<{ created: [] }>()

const api = useApi()
const toast = useToast()
const { t } = useI18n()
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
	'webhooks-unavailable': 'webhookForm.unavailable',
	'invalid-body': 'webhookForm.rejected',
}

function validate(): string {
	if (!form.name.trim()) {
		return t('webhookForm.nameRequired')
	}
	if (!isWebhookUrl(form.url)) {
		return t('webhookForm.urlInvalid')
	}
	if (!form.events.length) {
		return t('webhookForm.eventRequired')
	}
	if ([form.providers, form.currencies].some(text => parseCodes(text).length > MAX_FILTER_ITEMS)) {
		return t('webhookForm.tooManyCodes', { max: MAX_FILTER_ITEMS })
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
		errorMessage.value = t(PROBLEMS[apiProblemCode(error) ?? ''] ?? 'webhookForm.failed')
	}
	finally {
		saving.value = false
	}
}

async function copySecret() {
	try {
		await navigator.clipboard.writeText(secret.value)
		toast.add({ title: t('webhookForm.copied'), color: 'success' })
	}
	catch {
		toast.add({ title: t('webhookForm.copyFailed'), color: 'warning' })
	}
}
</script>

<template>
	<UModal
		v-model:open="open"
		:title="$t(secret ? 'webhookForm.createdTitle' : 'webhooks.create')"
		:description="$t(secret ? 'webhookForm.saveSecret' : 'webhookForm.intro')"
		:dismissible="!secret && !saving"
		:close="!secret && !saving"
	>
		<template #body>
			<div v-if="secret" class="space-y-4">
				<div class="flex gap-2">
					<UInput :model-value="secret" readonly :aria-label="$t('webhookForm.secret')" class="flex-1 font-mono" />
					<UButton color="neutral" variant="soft" icon="i-lucide-copy" @click="copySecret">
						{{ $t('webhookForm.copy') }}
					</UButton>
				</div>
				<i18n-t keypath="webhookForm.verify" tag="p" scope="global" class="text-sm text-muted">
					<template #header>
						<code>X-Signature</code>
					</template>
					<template #prefix>
						<code>sha256=</code>
					</template>
					<template #payload>
						<code>{X-Timestamp}.{body}</code>
					</template>
				</i18n-t>
			</div>
			<form v-else id="webhook-form" class="space-y-5" novalidate @submit.prevent="submit">
				<UAlert v-if="errorMessage" color="error" variant="subtle" role="alert" :description="errorMessage" />
				<UFormField :label="$t('webhookForm.name')" name="name">
					<UInput v-model="form.name" :maxlength="MAX_WEBHOOK_NAME" class="w-full" />
				</UFormField>
				<UFormField :label="$t('webhookForm.url')" name="url">
					<UInput v-model="form.url" type="url" placeholder="https://" class="w-full" />
				</UFormField>
				<fieldset class="space-y-2">
					<legend class="mb-2 text-sm font-medium">
						{{ $t('webhooks.events') }}
					</legend>
					<USwitch
						v-for="(texts, event) in EVENT_TEXTS"
						:key="event"
						:model-value="form.events.includes(event)"
						:label="$t(texts.label)"
						@update:model-value="checked => form.events = toggled(form.events, event, checked)"
					/>
					<p class="text-sm text-muted">
						{{ $t('webhookForm.laterEvents') }}
					</p>
				</fieldset>
				<UFormField :label="$t('webhooks.providers')" name="providers" :help="$t('webhookForm.providersHelp')">
					<UInput v-model="form.providers" class="w-full" />
				</UFormField>
				<UFormField :label="$t('webhooks.currencies')" name="currencies" :help="$t('webhookForm.currenciesHelp')">
					<UInput v-model="form.currencies" class="w-full" />
				</UFormField>
			</form>
		</template>
		<template #footer>
			<div class="flex w-full justify-end gap-2">
				<UButton v-if="secret" @click="open = false">
					{{ $t('webhookForm.done') }}
				</UButton>
				<template v-else>
					<UButton color="neutral" variant="ghost" :disabled="saving" @click="open = false">
						{{ $t('common.cancel') }}
					</UButton>
					<UButton type="submit" form="webhook-form" :loading="saving">
						{{ $t('webhookForm.submit') }}
					</UButton>
				</template>
			</div>
		</template>
	</UModal>
</template>
