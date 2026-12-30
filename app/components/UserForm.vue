<script setup lang="ts">
import type { AdminUserDetail } from '#shared/types/admin'

// Creates an account. It starts without staff roles: those are assigned in
// the user's page, which opens next.
const open = defineModel<boolean>('open', { required: true })

const api = useApi()
const toast = useToast()
const { t, locale } = useI18n()
const saving = ref(false)
const passwordVisible = ref(false)
// Message key: the text follows the language.
const errorKey = ref('')
const form = reactive({ email: '', password: '' })

watch(open, () => {
	Object.assign(form, { email: '', password: '' })
	errorKey.value = ''
	passwordVisible.value = false
})

const PROBLEMS: Record<string, string> = {
	'conflict': 'userForm.taken',
	'invalid-email': 'userForm.emailInvalid',
	'invalid-password': 'userForm.passwordInvalid',
	'forbidden': 'userForm.forbidden',
}

async function submit() {
	errorKey.value = ''
	if (!isPasswordLength(form.password)) {
		errorKey.value = 'userForm.passwordInvalid'
		return
	}
	saving.value = true
	try {
		const { data } = await api<{ data: Pick<AdminUserDetail, 'id'> }>('/api/admin/users', {
			method: 'POST',
			body: { email: form.email.trim(), password: form.password, locale: locale.value },
		})
		toast.add({ title: t('userForm.created'), color: 'success' })
		open.value = false
		await navigateTo(`/users/${data.id}`)
	}
	catch (error) {
		errorKey.value = PROBLEMS[apiProblemCode(error) ?? ''] ?? 'userForm.failed'
	}
	finally {
		saving.value = false
	}
}
</script>

<template>
	<UModal v-model:open="open" :title="$t('userForm.title')" :description="$t('userForm.intro')" :dismissible="!saving" :close="!saving">
		<template #body>
			<form id="user-form" class="space-y-5" @submit.prevent="submit">
				<UAlert v-if="errorKey" color="error" variant="subtle" role="alert" :description="$t(errorKey, { min: MIN_PASSWORD, max: MAX_PASSWORD })" />
				<UFormField :label="$t('login.email')" name="email" required>
					<UInput v-model="form.email" type="email" autocomplete="off" required autofocus icon="i-lucide-mail" class="w-full" />
				</UFormField>
				<UFormField :label="$t('userForm.password')" name="password" :help="$t('userForm.passwordHelp', { min: MIN_PASSWORD })" required>
					<UInput v-model="form.password" :type="passwordVisible ? 'text' : 'password'" autocomplete="new-password" required icon="i-lucide-lock" class="w-full">
						<template #trailing>
							<UButton
								color="neutral"
								variant="link"
								size="sm"
								:icon="passwordVisible ? 'i-lucide-eye-off' : 'i-lucide-eye'"
								:aria-label="$t(passwordVisible ? 'login.hidePassword' : 'login.showPassword')"
								:title="$t(passwordVisible ? 'login.hidePassword' : 'login.showPassword')"
								@click="passwordVisible = !passwordVisible"
							/>
						</template>
					</UInput>
				</UFormField>
			</form>
		</template>
		<template #footer>
			<div class="flex w-full justify-end gap-2">
				<UButton color="neutral" variant="ghost" :disabled="saving" @click="open = false">
					{{ $t('common.cancel') }}
				</UButton>
				<UButton type="submit" form="user-form" :loading="saving">
					{{ $t('userForm.submit') }}
				</UButton>
			</div>
		</template>
	</UModal>
</template>
