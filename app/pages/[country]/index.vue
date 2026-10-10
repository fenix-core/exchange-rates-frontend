<script setup lang="ts">
import { findCountry } from '#shared/utils/catalog'

definePageMeta({
	validate: route => typeof route.params.country === 'string' && Boolean(findCountry(route.params.country)),
})

const route = useRoute()
const config = useRuntimeConfig().public
const { country, data, status, refresh } = useCountryRates(String(route.params.country))

const official = computed(() => country.providers.find(provider => provider.kind === 'official'))
const officialList = computed(() => (official.value ? data.value?.[official.value.slug] : null))
const officialDollar = computed(() => (official.value ? rateOf(officialList.value, official.value.dollarCurrency) : null))

// Remaining official currencies (EUR, CNY, …) in a compact table.
const otherCurrencies = computed(() => {
	const rates = officialList.value?.rates ?? {}
	return Object.values(rates)
		.filter(rate => rate.currency && rate.currency !== official.value?.dollarCurrency)
		.map(rate => ({ currency: rate.currency!, rate: toDecimal(rate.rate) }))
		.filter((entry): entry is { currency: string, rate: Decimal } => entry.rate !== null)
		.sort((left, right) => (left.currency === 'EUR' ? -1 : right.currency === 'EUR' ? 1 : left.currency.localeCompare(right.currency)))
})

// Keep the numbers fresh while the tab is visible.
onMounted(() => {
	const timer = setInterval(() => {
		if (document.visibilityState === 'visible') {
			refresh()
		}
	}, config.refreshIntervalSeconds * 1000)
	onBeforeUnmount(() => clearInterval(timer))
})

const dollarText = computed(() => (officialDollar.value ? `${formatAmount(officialDollar.value)} Bs` : ''))
const title = 'Dólar BCV hoy en Venezuela'
const description = computed(() => dollarText.value
	? `Dólar BCV hoy: ${dollarText.value}. Compara con Binance P2P y el dólar promedio, y calcula montos en dólares, euros y bolívares.`
	: 'Tasa oficial del BCV, dólar Binance P2P y dólar promedio en Venezuela, con calculadora de dólares, euros y bolívares.')

useSeoMeta({
	title,
	description,
	ogTitle: title,
	ogDescription: description,
	ogType: 'website',
	ogUrl: `${config.siteUrl}/${country.code}`,
	twitterCard: 'summary',
})

useHead({
	link: [{ rel: 'canonical', href: `${config.siteUrl}/${country.code}` }],
	script: computed(() => {
		const list = officialList.value
		if (!list || !official.value) {
			return []
		}
		const specifications = Object.values(list.rates)
			.filter(rate => rate.rate && rate.currency)
			.map(rate => ({
				'@type': 'ExchangeRateSpecification',
				'currency': rate.currency,
				'currentExchangeRate': {
					'@type': 'UnitPriceSpecification',
					'price': rate.rate,
					'priceCurrency': list.base_currency,
				},
			}))
		return [{
			type: 'application/ld+json',
			innerHTML: JSON.stringify({
				'@context': 'https://schema.org',
				'@type': 'WebPage',
				'name': title,
				'about': { '@type': 'Organization', 'name': 'Banco Central de Venezuela' },
				'mainEntity': specifications,
			}),
		}]
	}),
})
</script>

<template>
	<div class="flex flex-col gap-4 pt-6">
		<section>
			<h1 class="text-2xl font-bold sm:text-3xl">
				{{ country.flag }} {{ title }}
			</h1>
			<p class="mt-1 text-sm text-muted">
				Tasa oficial, mercado paralelo y promedio, en bolívares por dólar.
			</p>
		</section>

		<AdSlot name="top" />

		<UAlert
			v-if="status === 'success' && data && Object.values(data).every(entry => !entry)"
			color="warning"
			variant="subtle"
			icon="i-lucide-cloud-off"
			title="No pudimos obtener las tasas"
			description="La fuente no respondió. Reintentaremos en unos minutos."
		/>

		<section class="grid grid-cols-1 gap-4 md:grid-cols-3" aria-label="Tasas del dólar">
			<RateCard
				v-for="provider in country.providers"
				:key="provider.slug"
				:provider="provider"
				:rates="data?.[provider.slug]"
				:loading="status === 'pending'"
			/>
		</section>

		<GapCard :country="country" :rates="data" />

		<AdSlot name="inFeed" />

		<section v-if="otherCurrencies.length" aria-labelledby="other-currencies">
			<UCard>
				<template #header>
					<h2 id="other-currencies" class="text-base font-semibold">
						Otras divisas · {{ official?.name }}
					</h2>
				</template>
				<ul class="grid grid-cols-2 gap-x-6 gap-y-2 sm:grid-cols-3">
					<li v-for="entry in otherCurrencies" :key="entry.currency" class="flex justify-between gap-2 text-sm">
						<span class="font-medium">{{ entry.currency }}</span>
						<span class="tabular">{{ formatRate(entry.rate) }} Bs</span>
					</li>
				</ul>
			</UCard>
		</section>

		<section class="prose-sm flex flex-col gap-2 text-sm text-muted">
			<h2 class="text-base font-semibold text-default">
				¿Qué tasa usar?
			</h2>
			<p>
				La <strong>tasa BCV</strong> es la oficial publicada por el Banco Central de Venezuela y es la referencia
				legal para precios y facturación. <strong>Binance P2P</strong> refleja el precio del USDT entre particulares
				(mercado paralelo) y el <strong>dólar promedio</strong> es la media simple de ambas.
			</p>
			<p>
				Usa el botón <strong>Calculadora</strong> para combinar montos, por ejemplo
				<span class="font-mono">100$ + 1000Bs</span>, y obtener el total en ambas monedas.
			</p>
		</section>

		<AdSlot name="bottom" />
	</div>
</template>
