<script setup lang="ts">
// Changes the password of the signed-in account.
const open = defineModel<boolean>('open', { required: true })

const { changePassword } = useAuth()
const toast = useToast()
const { t } = useI18n()
const saving = ref(false)
// Message key: the text follows the language.
const errorKey = ref('')
const form = reactive({ current: '', next: '', repeated: '' })

watch(open, () => {
	Object.assign(form, { current: '', next: '', repeated: '' })
	errorKey.value = ''
})

const PROBLEMS: Record<string, string> = {
	'invalid-current-password': 'passwordForm.wrongCurrent',
	'invalid-password': 'userForm.passwordInvalid',
}

function validate(): string {
	if (!isPasswordLength(form.next)) {
		return 'userForm.passwordInvalid'
	}
	// There is no way to recover a mistyped password.
	return form.next === form.repeated ? '' : 'passwordForm.mismatch'
}

async function submit() {
	errorKey.value = validate()
	if (errorKey.value) {
		return
	}
	saving.value = true
	try {
		await changePassword(form.current, form.next)
		toast.add({ title: t('passwordForm.saved'), color: 'success' })
		open.value = false
	}
	catch (error) {
		const tooMany = (error as { statusCode?: number }).statusCode === 429
		errorKey.value = tooMany ? 'login.tooMany' : PROBLEMS[apiProblemCode(error) ?? ''] ?? 'passwordForm.failed'
	}
	finally {
		saving.value = false
	}
}
</script>

<template>
	<UModal v-model:open="open" :title="$t('passwordForm.title')" :description="$t('passwordForm.intro')" :dismissible="!saving" :close="!saving">
		<template #body>
			<form id="password-form" class="space-y-5" @submit.prevent="submit">
				<UAlert v-if="errorKey" color="error" variant="subtle" role="alert" :description="$t(errorKey, { min: MIN_PASSWORD, max: MAX_PASSWORD })" />
				<UFormField :label="$t('passwordForm.current')" name="current">
					<PasswordInput v-model="form.current" autocomplete="current-password" />
				</UFormField>
				<UFormField :label="$t('passwordForm.next')" name="next" :help="$t('passwordForm.nextHelp', { min: MIN_PASSWORD })">
					<PasswordInput v-model="form.next" autocomplete="new-password" />
				</UFormField>
				<UFormField :label="$t('passwordForm.repeated')" name="repeated">
					<PasswordInput v-model="form.repeated" autocomplete="new-password" />
				</UFormField>
			</form>
		</template>
		<template #footer>
			<div class="flex w-full justify-end gap-2">
				<UButton color="neutral" variant="ghost" :disabled="saving" @click="open = false">
					{{ $t('common.cancel') }}
				</UButton>
				<UButton type="submit" form="password-form" :loading="saving">
					{{ $t('common.save') }}
				</UButton>
			</div>
		</template>
	</UModal>
</template>
