<script setup lang="ts">
import type { NuxtError } from '#app'

const props = defineProps<{ error: NuxtError }>()

const MESSAGES: Record<number, string> = {
	403: 'errors.forbidden',
	404: 'errors.notFound',
	502: 'errors.unavailable',
}
const message = computed(() => MESSAGES[props.error.statusCode ?? 0] ?? 'errors.unexpected')

// This page replaces `app.vue`, so it sets its own language and title.
const { locale, t } = useI18n()
useHead({ htmlAttrs: { lang: locale }, title: () => t('app.title') })
</script>

<template>
	<UApp>
		<main class="flex min-h-dvh flex-col items-center justify-center gap-4 px-4 text-center">
			<p class="text-4xl font-bold text-primary">
				{{ error.statusCode }}
			</p>
			<h1 class="text-lg">
				{{ $t(message) }}
			</h1>
			<UButton @click="clearError({ redirect: '/' })">
				{{ $t('errors.goHome') }}
			</UButton>
		</main>
	</UApp>
</template>
