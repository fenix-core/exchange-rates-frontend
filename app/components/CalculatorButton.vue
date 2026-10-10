<script setup lang="ts">
import { COUNTRIES, findCountry } from '#shared/utils/catalog'

// Floating action button available on every page. On phones the modal goes
// fullscreen so the on-screen keyboard does not cover the result.
const route = useRoute()
const countryCode = computed(() => {
	const param = route.params.country
	const code = typeof param === 'string' ? param : ''
	return findCountry(code)?.code ?? COUNTRIES[0]!.code
})

const open = ref(false)
const isMobile = ref(false)

onMounted(() => {
	const query = window.matchMedia('(max-width: 639px)')
	isMobile.value = query.matches
	query.addEventListener('change', event => (isMobile.value = event.matches))
})

const { country, data } = useCountryRates(countryCode.value)
</script>

<template>
	<UModal
		v-model:open="open"
		title="Calculadora"
		description="Convierte y combina montos en dólares, bolívares y euros."
		:fullscreen="isMobile"
	>
		<UButton
			icon="i-lucide-calculator"
			size="xl"
			class="fixed right-4 bottom-4 z-40 rounded-full shadow-lg sm:right-6 sm:bottom-6"
			aria-label="Abrir calculadora"
			label="Calculadora"
			:ui="{ label: 'hidden sm:inline' }"
		/>

		<template #body>
			<CalculatorPanel :country="country" :rates="data" />
		</template>
	</UModal>
</template>
