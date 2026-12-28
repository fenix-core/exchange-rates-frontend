// Restores the language chosen in a previous visit. Spanish until one is chosen.
export default defineNuxtPlugin(async (nuxtApp) => {
	const saved = useLanguageCookie().value
	if (saved && saved !== nuxtApp.$i18n.locale.value && nuxtApp.$i18n.localeCodes.value.includes(saved)) {
		await nuxtApp.$i18n.setLocale(saved)
	}
})
