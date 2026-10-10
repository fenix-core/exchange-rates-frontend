<script setup lang="ts">
import type { ApiRatesList } from '#shared/types/api'
import type { ProviderEntry } from '#shared/utils/catalog'

const props = defineProps<{
	provider: ProviderEntry
	rates: ApiRatesList | null | undefined
	loading?: boolean
}>()

const KIND_LABEL: Record<ProviderEntry['kind'], string> = {
	official: 'Oficial',
	parallel: 'Paralelo',
	average: 'Promedio',
}

const main = computed(() => props.rates?.rates[props.provider.dollarCurrency] ?? null)
const mainRate = computed(() => toDecimal(main.value?.rate))
const change = computed(() => toDecimal(main.value?.percent_difference))

const trend = computed(() => {
	switch (main.value?.status) {
		case '>': return { icon: 'i-lucide-trending-up', color: 'text-error' }
		case '<': return { icon: 'i-lucide-trending-down', color: 'text-success' }
		case '=': return { icon: 'i-lucide-minus', color: 'text-muted' }
		default: return null
	}
})

const updatedAt = computed(() => {
	const timestamp = main.value?.timestamp ?? props.rates?.timestamp
	// The BCV publishes a value date (valid from midnight), the others a live time.
	return props.provider.kind === 'official' ? formatDate(timestamp) : formatDateTime(timestamp)
})
</script>

<template>
	<UCard :ui="{ body: 'flex flex-col gap-3' }">
		<div class="flex items-start justify-between gap-2">
			<div>
				<h2 class="text-base font-semibold">
					{{ provider.name }}
				</h2>
				<p class="text-xs text-muted">
					{{ provider.dollarCurrency }} → Bs
				</p>
			</div>
			<UBadge :label="KIND_LABEL[provider.kind]" variant="subtle" :color="provider.kind === 'official' ? 'primary' : 'neutral'" />
		</div>

		<USkeleton v-if="loading && !mainRate" class="h-10 w-40" />
		<div v-else-if="mainRate" class="flex items-baseline gap-2">
			<span class="tabular text-3xl font-bold sm:text-4xl">{{ formatAmount(mainRate) }}</span>
			<span class="text-sm text-muted">Bs</span>
			<span v-if="trend" class="ml-auto flex items-center gap-1 text-sm" :class="trend.color">
				<UIcon :name="trend.icon" class="size-4" />
				<span v-if="change" class="tabular">{{ formatAmount(change) }}%</span>
			</span>
		</div>
		<p v-else class="text-sm text-muted">
			Tasa no disponible en este momento.
		</p>

		<p class="text-xs text-muted">
			{{ provider.kind === 'official' ? 'Vigente:' : 'Actualizado:' }} {{ updatedAt }}
		</p>
	</UCard>
</template>
