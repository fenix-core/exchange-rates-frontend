<script setup lang="ts">
import { en, es } from '@nuxt/ui/locale'

const { locale, t } = useI18n()

useHead({
	htmlAttrs: { lang: locale },
	titleTemplate: title => (title ? `${title} · ${t('app.title')}` : t('app.title')),
})
</script>

<template>
	<UApp :locale="locale === 'en' ? en : es">
		<NuxtLayout>
			<NuxtPage />
		</NuxtLayout>
	</UApp>
</template>
