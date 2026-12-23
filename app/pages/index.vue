<script setup lang="ts">
useHead({ title: 'Inicio' })

const { user } = useAuth()
const modules = computed(() => visibleNav(NAV, user.value?.permissions ?? []).filter(isNavGroup))
</script>

<template>
	<div class="space-y-6">
		<PageHeader title="Inicio" description="Accesos disponibles para tu cuenta." />
		<UAlert
			v-if="!modules.length"
			color="neutral"
			variant="subtle"
			icon="i-lucide-info"
			description="Tu cuenta no tiene acceso a ningún módulo de gestión. Pide a un administrador que te asigne un rol."
		/>
		<section v-for="group in modules" :key="group.key">
			<h2 class="mb-3 text-xs font-semibold uppercase tracking-wider text-dimmed">
				{{ group.label }}
			</h2>
			<div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
				<NuxtLink
					v-for="view in group.children"
					:key="view.to"
					:to="view.to"
					class="flex items-center gap-4 rounded-2xl border border-default bg-default p-5 font-semibold transition-colors hover:border-primary"
				>
					<span class="grid size-11 place-items-center rounded-xl bg-primary/10 text-primary">
						<UIcon :name="view.icon" class="size-5" />
					</span>
					{{ view.label }}
				</NuxtLink>
			</div>
		</section>
	</div>
</template>
