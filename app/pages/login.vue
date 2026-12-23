<script setup lang="ts">
useHead({ title: 'Iniciar sesión' })

const route = useRoute()
const { login } = useAuth()

const credentials = reactive({ email: '', password: '' })
const errorMessage = ref('')
const submitting = ref(false)

const ERROR_MESSAGES: Record<number, string> = {
	401: 'Correo o contraseña incorrectos.',
	403: 'Esta cuenta no puede iniciar sesión. Contacta a un administrador.',
	429: 'Demasiados intentos. Espera un minuto y vuelve a probar.',
}

async function submit() {
	errorMessage.value = ''
	submitting.value = true
	try {
		await login(credentials.email.trim(), credentials.password)
		await navigateTo(safeRedirect(route.query.redirect), { replace: true })
	}
	catch (error) {
		const status = (error as { statusCode?: number }).statusCode ?? 0
		errorMessage.value = ERROR_MESSAGES[status] ?? 'No se pudo iniciar sesión. Intenta de nuevo en unos minutos.'
	}
	finally {
		submitting.value = false
	}
}
</script>

<template>
	<main class="flex min-h-dvh items-center justify-center px-4">
		<UCard class="w-full max-w-sm">
			<template #header>
				<h1 class="text-lg font-semibold">
					Iniciar sesión
				</h1>
				<p class="text-sm text-muted">
					Gestión de Tasas de Cambio
				</p>
			</template>

			<form class="space-y-4" @submit.prevent="submit">
				<UAlert v-if="errorMessage" color="error" variant="subtle" role="alert" :description="errorMessage" />
				<UFormField label="Correo electrónico" name="email">
					<UInput v-model="credentials.email" type="email" autocomplete="username" required autofocus class="w-full" />
				</UFormField>
				<UFormField label="Contraseña" name="password">
					<UInput v-model="credentials.password" type="password" autocomplete="current-password" required class="w-full" />
				</UFormField>
				<UButton type="submit" block :loading="submitting">
					Entrar
				</UButton>
			</form>
		</UCard>
	</main>
</template>
