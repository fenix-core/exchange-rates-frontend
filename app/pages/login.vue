<script setup lang="ts">
definePageMeta({ layout: 'auth' })
const { t } = useI18n()
useHead({ title: () => t('login.title') })

const route = useRoute()
const { login } = useAuth()

const credentials = reactive({ email: '', password: '' })
// Message key: the text follows the language.
const errorKey = ref('')
const submitting = ref(false)
const passwordVisible = ref(false)

const ERROR_MESSAGES: Record<number, string> = {
	401: 'login.invalid',
	403: 'login.forbidden',
	429: 'login.tooMany',
}

async function submit() {
	errorKey.value = ''
	submitting.value = true
	try {
		await login(credentials.email.trim(), credentials.password)
		await navigateTo(safeRedirect(route.query.redirect), { replace: true })
	}
	catch (error) {
		const status = (error as { statusCode?: number }).statusCode ?? 0
		errorKey.value = ERROR_MESSAGES[status] ?? 'login.failed'
	}
	finally {
		submitting.value = false
	}
}
</script>

<template>
	<div>
		<h1 class="text-2xl font-extrabold text-highlighted">
			{{ $t('login.title') }}
		</h1>
		<p class="mb-8 mt-1 text-sm text-muted">
			{{ $t('login.intro') }}
		</p>
		<form class="space-y-5" @submit.prevent="submit">
			<UAlert v-if="errorKey" color="error" variant="subtle" role="alert" :description="$t(errorKey)" />
			<UFormField :label="$t('login.email')" name="email">
				<UInput v-model="credentials.email" type="email" autocomplete="username" required autofocus size="lg" icon="i-lucide-mail" class="w-full" />
			</UFormField>
			<UFormField :label="$t('login.password')" name="password">
				<UInput v-model="credentials.password" :type="passwordVisible ? 'text' : 'password'" autocomplete="current-password" required size="lg" icon="i-lucide-lock" class="w-full">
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
			<UButton type="submit" block size="lg" :loading="submitting">
				{{ $t('login.submit') }}
			</UButton>
		</form>
	</div>
</template>
