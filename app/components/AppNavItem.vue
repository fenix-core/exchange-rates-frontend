<script setup lang="ts">
import type { NavEntry } from '~/utils/nav'

const props = defineProps<{ entry: NavEntry, openGroup: string | null }>()
const emit = defineEmits<{ toggle: [key: string], navigate: [] }>()

const route = useRoute()
const group = computed(() => (isNavGroup(props.entry) ? props.entry : null))
const leaf = computed(() => (isNavGroup(props.entry) ? null : props.entry))
const isOpen = computed(() => group.value?.key === props.openGroup)
const isActiveGroup = computed(() => group.value?.children.some(child => isActivePath(child.to, route.path)) ?? false)

const linkClass = (to: string) => isActivePath(to, route.path)
	? 'bg-primary/10 text-primary font-semibold'
	: 'text-toned hover:bg-elevated hover:text-highlighted'
</script>

<template>
	<NuxtLink
		v-if="leaf"
		:to="leaf.to"
		class="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors"
		:class="linkClass(leaf.to)"
		@click="emit('navigate')"
	>
		<UIcon :name="leaf.icon" class="size-5 shrink-0" />
		{{ $t(leaf.label) }}
	</NuxtLink>

	<div v-else-if="group">
		<button
			type="button"
			class="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors hover:bg-elevated"
			:class="isActiveGroup ? 'font-semibold text-primary' : 'text-toned'"
			:aria-expanded="isOpen"
			@click="emit('toggle', group.key)"
		>
			<UIcon :name="group.icon" class="size-5 shrink-0" />
			<span class="flex-1 text-left">{{ $t(group.label) }}</span>
			<UIcon name="i-lucide-chevron-down" class="size-4 shrink-0 text-dimmed transition-transform" :class="{ 'rotate-180': isOpen }" />
		</button>
		<ul v-show="isOpen" class="my-1 ml-5 space-y-1 border-l border-default pl-3">
			<li v-for="child in group.children" :key="child.to">
				<NuxtLink
					:to="child.to"
					class="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm transition-colors"
					:class="linkClass(child.to)"
					@click="emit('navigate')"
				>
					<UIcon :name="child.icon" class="size-4 shrink-0" />
					{{ $t(child.label) }}
				</NuxtLink>
			</li>
		</ul>
	</div>
</template>
