export type AppLocale = 'es' | 'en'

export function useLanguageCookie() {
	return useCookie<AppLocale | undefined>('language', { sameSite: 'strict', maxAge: 31_536_000 })
}
