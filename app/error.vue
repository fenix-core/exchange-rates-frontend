<script setup lang="ts">
import type { NuxtError } from '#app'

const props = defineProps<{ error: NuxtError }>()

const message = computed(() => {
	if (props.error.statusCode === 404) {
		return 'Esta página no existe.'
	}
	return props.error.statusCode === 403 || props.error.statusCode === 502
		? props.error.statusMessage
		: 'Ocurrió un error inesperado.'
})
</script>

<template>
	<UApp>
		<main class="flex min-h-dvh flex-col items-center justify-center gap-4 px-4 text-center">
			<p class="text-4xl font-bold text-primary">
				{{ error.statusCode }}
			</p>
			<h1 class="text-lg">
				{{ message }}
			</h1>
			<UButton @click="clearError({ redirect: '/' })">
				Ir al inicio
			</UButton>
		</main>
	</UApp>
</template>
