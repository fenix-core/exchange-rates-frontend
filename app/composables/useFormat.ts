import type { AppLocale } from './useLanguageCookie'

// English groups thousands with commas, like the number inputs do in it.
const REGIONS: Record<AppLocale, string> = { es: 'es-VE', en: 'en-US' }

export function useFormat() {
	const { locale, t } = useI18n()
	const numberFormat = computed(() => new Intl.NumberFormat(REGIONS[locale.value]))
	const dateTime = computed(() => new Intl.DateTimeFormat(REGIONS[locale.value], { dateStyle: 'medium', timeStyle: 'short', timeZone: 'America/Caracas' }))

	return {
		formatQuota: (quota: number | null) => (quota === null ? t('limits.unlimited') : numberFormat.value.format(quota)),
		formatDateTime: (value: string | null | undefined) => (value ? dateTime.value.format(new Date(value)) : '—'),
	}
}
