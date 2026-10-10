<script setup lang="ts">
const siteName = useRuntimeConfig().public.siteName
</script>

<template>
	<header class="sticky top-0 z-30 border-b border-default bg-default/80 backdrop-blur">
		<div class="mx-auto flex h-14 max-w-5xl items-center justify-between gap-2 px-4 sm:px-6">
			<NuxtLink to="/ve" class="flex items-center gap-2 font-semibold">
				<UIcon name="i-lucide-arrow-left-right" class="size-5 text-primary" />
				<span>{{ siteName }}</span>
			</NuxtLink>
			<div class="flex items-center gap-1">
				<UBadge label="🇻🇪 Venezuela" color="neutral" variant="subtle" />
				<UColorModeButton />
			</div>
		</div>
	</header>
</template>
