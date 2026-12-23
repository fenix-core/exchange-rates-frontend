<script setup lang="ts">
defineProps<{ title: string, description?: string }>()
</script>

<template>
	<div class="flex flex-wrap items-end justify-between gap-4">
		<div>
			<h1 class="text-2xl font-extrabold text-highlighted">
				{{ title }}
			</h1>
			<p v-if="description" class="mt-1 text-sm text-muted">
				{{ description }}
			</p>
		</div>
		<div class="flex items-center gap-2">
			<slot />
		</div>
	</div>
</template>
