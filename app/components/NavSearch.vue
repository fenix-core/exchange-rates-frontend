<script setup lang="ts">
import type { NavEntry, NavLeaf } from '~/utils/nav'

const props = defineProps<{ entries: NavEntry[] }>()

const query = ref('')
const input = useTemplateRef<{ inputRef: HTMLInputElement | null }>('input')
const results = computed(() => searchNav(props.entries, query.value))

async function open(leaf: NavLeaf | undefined) {
	if (leaf) {
		query.value = ''
		await navigateTo(leaf.to)
	}
}

// `meta_k` is Ctrl+K outside macOS.
defineShortcuts({
	meta_k: { usingInput: true, handler: () => input.value?.inputRef?.focus() },
})
</script>

<template>
	<div class="relative max-w-md flex-1">
		<UInput
			ref="input"
			v-model="query"
			icon="i-lucide-search"
			placeholder="Buscar en el menú…"
			aria-label="Buscar en el menú"
			variant="soft"
			class="w-full"
			@keydown.esc="query = ''"
			@keydown.enter="open(results[0])"
		>
			<template #trailing>
				<UKbd value="meta" /><UKbd value="K" />
			</template>
		</UInput>
		<div v-if="query.trim()" class="absolute inset-x-0 top-full z-30 mt-2 rounded-lg border border-default bg-default py-1 shadow-lg">
			<button
				v-for="leaf in results"
				:key="leaf.to"
				type="button"
				class="flex w-full items-center gap-3 px-3 py-2 text-left text-sm hover:bg-elevated"
				@click="open(leaf)"
			>
				<UIcon :name="leaf.icon" class="size-4 text-dimmed" />
				{{ leaf.label }}
			</button>
			<p v-if="!results.length" class="px-3 py-2 text-sm text-muted">
				Sin resultados.
			</p>
		</div>
	</div>
</template>
