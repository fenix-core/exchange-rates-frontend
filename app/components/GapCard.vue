<script setup lang="ts">
import type { CountryEntry } from '#shared/utils/catalog'
import type { ProviderRates } from '~/composables/useCountryRates'

const props = defineProps<{
	country: CountryEntry
	rates: ProviderRates | null | undefined
}>()

const comparison = computed(() => {
	const official = props.country.providers.find(provider => provider.kind === 'official')
	const parallel = props.country.providers.find(provider => provider.kind === 'parallel')
	if (!official || !parallel || !props.rates) {
		return null
	}
	const officialRate = rateOf(props.rates[official.slug], official.dollarCurrency)
	const parallelRate = rateOf(props.rates[parallel.slug], parallel.dollarCurrency)
	if (!officialRate || !parallelRate || officialRate.isZero()) {
		return null
	}
	return {
		official,
		parallel,
		percent: gapPercent(officialRate, parallelRate),
		difference: parallelRate.minus(officialRate),
	}
})
</script>

<template>
	<UCard v-if="comparison">
		<div class="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
			<div>
				<h2 class="text-base font-semibold">
					Brecha cambiaria
				</h2>
				<p class="text-sm text-muted">
					{{ comparison.parallel.name }} vs {{ comparison.official.name }}
				</p>
			</div>
			<div class="flex items-baseline gap-3">
				<span class="tabular text-2xl font-bold" :class="comparison.percent.isNegative() ? 'text-success' : 'text-warning'">
					{{ formatAmount(comparison.percent) }}%
				</span>
				<span class="tabular text-sm text-muted">{{ formatAmount(comparison.difference) }} Bs por dólar</span>
			</div>
		</div>
	</UCard>
</template>
