import type { AppLocale } from './useLanguageCookie'

// English groups thousands with commas, like the number inputs do in it.
const REGIONS: Record<AppLocale, string> = { es: 'es-VE', en: 'en-US' }

export function useFormat() {
	const { locale, t } = useI18n()
	const numberFormat = computed(() => new Intl.NumberFormat(REGIONS[locale.value]))
	const dateTime = computed(() => new Intl.DateTimeFormat(REGIONS[locale.value], { dateStyle: 'medium', timeStyle: 'short', timeZone: 'America/Caracas' }))

	const date = computed(() => new Intl.DateTimeFormat(REGIONS[locale.value], { dateStyle: 'medium', timeZone: 'UTC' }))
	// Up to the 12 decimals the API stores.
	const rate = computed(() => new Intl.NumberFormat(REGIONS[locale.value], { maximumFractionDigits: 12 }))

	return {
		// A calendar date, `YYYY-MM-DD`: the same day everywhere.
		formatDate: (value: string) => date.value.format(new Date(`${value}T00:00:00Z`)),
		// Takes the decimal string as it is, so no digit is lost.
		formatRate: (value: string) => rate.value.format(value as Intl.StringNumericLiteral),
		formatQuota: (quota: number | null) => (quota === null ? t('limits.unlimited') : numberFormat.value.format(quota)),
		formatDateTime: (value: string | null | undefined) => (value ? dateTime.value.format(new Date(value)) : '—'),
	}
}
