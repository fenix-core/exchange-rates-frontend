<script setup lang="ts">
useHead({ title: 'Inicio' })

const { user, logout } = useAuth()
const errorMessage = ref('')

async function signOut() {
	errorMessage.value = ''
	try {
		await logout()
		await navigateTo('/login')
	}
	catch {
		errorMessage.value = 'No se pudo cerrar la sesión. Intenta de nuevo.'
	}
}
</script>

<template>
	<main class="mx-auto max-w-3xl space-y-6 px-4 py-8">
		<header class="flex flex-wrap items-center justify-between gap-4">
			<div>
				<h1 class="text-xl font-semibold">
					Gestión de Tasas de Cambio
				</h1>
				<p class="text-sm text-muted">
					{{ user?.email }}
				</p>
			</div>
			<UButton color="neutral" variant="subtle" icon="i-lucide-log-out" @click="signOut">
				Cerrar sesión
			</UButton>
		</header>
		<UAlert v-if="errorMessage" color="error" variant="subtle" role="alert" :description="errorMessage" />
		<UCard>
			<template v-if="user?.permissions.length">
				<h2 class="mb-3 font-medium">
					Permisos de tu cuenta
				</h2>
				<div class="flex flex-wrap gap-2">
					<UBadge v-for="permission in user.permissions" :key="permission" color="neutral" variant="subtle">
						{{ permission }}
					</UBadge>
				</div>
			</template>
			<p v-else class="text-muted">
				Tu cuenta no tiene permisos de administración.
			</p>
		</UCard>
	</main>
</template>
