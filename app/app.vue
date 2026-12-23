<script setup lang="ts">
import { es } from '@nuxt/ui/locale'

useHead({
	titleTemplate: title => (title ? `${title} · Gestión de Tasas` : 'Gestión de Tasas'),
})
</script>

<template>
	<UApp :locale="es">
		<NuxtLayout>
			<NuxtPage />
		</NuxtLayout>
	</UApp>
</template>
