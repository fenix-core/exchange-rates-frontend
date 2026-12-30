<script setup lang="ts">
const { user, logout } = useAuth()
const route = useRoute()
const toast = useToast()
const { t } = useI18n()

const entries = computed(() => visibleNav(NAV, user.value?.permissions ?? []))

// One module open at a time: the one of the current page, or the last clicked.
const openGroup = ref<string | null>(null)
watch(() => route.path, (path) => {
	const current = NAV.filter(isNavGroup).find(group => group.children.some(child => isActivePath(child.to, path)))
	if (current) {
		openGroup.value = current.key
	}
}, { immediate: true })

const isSidebarOpen = ref(false)
const isSidebarCollapsed = useCookie<boolean>('sidebar-collapsed', { default: () => false, sameSite: 'strict', maxAge: 31_536_000 })

const changingPassword = ref(false)

async function signOut() {
	try {
		await logout()
		await navigateTo('/login')
	}
	catch {
		toast.add({ title: t('nav.signOutFailed'), color: 'error' })
	}
}
</script>

<template>
	<div class="min-h-dvh bg-muted">
		<aside
			class="fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-default bg-default transition-transform"
			:class="[isSidebarOpen ? 'translate-x-0' : 'invisible -translate-x-full', isSidebarCollapsed ? '' : 'lg:visible lg:translate-x-0']"
		>
			<div class="flex h-16 items-center border-b border-default px-5">
				<BrandLogo />
			</div>
			<nav class="flex-1 overflow-y-auto px-3 py-5" :aria-label="$t('nav.main')">
				<p class="mb-2 px-3 text-xs font-semibold uppercase tracking-wider text-dimmed">
					{{ $t('nav.main') }}
				</p>
				<ul class="space-y-1">
					<li v-for="entry in entries" :key="entry.label">
						<AppNavItem
							:entry="entry"
							:open-group="openGroup"
							@toggle="key => openGroup = openGroup === key ? null : key"
							@navigate="isSidebarOpen = false"
						/>
					</li>
				</ul>
			</nav>
			<div class="border-t border-default p-4">
				<div class="mb-3 flex items-center gap-3">
					<UAvatar :alt="user?.email" />
					<div class="min-w-0 flex-1">
						<p class="truncate text-sm font-semibold" :title="user?.email">
							{{ user?.email }}
						</p>
						<RoleSwitch />
					</div>
				</div>
				<div class="space-y-2">
					<UButton block color="neutral" variant="ghost" icon="i-lucide-lock" size="sm" @click="changingPassword = true">
						{{ $t('passwordForm.title') }}
					</UButton>
					<UButton block color="neutral" variant="soft" icon="i-lucide-log-out" size="sm" @click="signOut">
						{{ $t('nav.signOut') }}
					</UButton>
				</div>
			</div>
		</aside>

		<PasswordForm v-model:open="changingPassword" />

		<div v-if="isSidebarOpen" class="fixed inset-0 z-30 bg-black/40 lg:hidden" @click="isSidebarOpen = false" />

		<div class="flex min-h-dvh flex-col transition-[padding]" :class="{ 'lg:pl-64': !isSidebarCollapsed }">
			<header class="sticky top-0 z-20 flex h-16 items-center gap-2 border-b border-default bg-default/80 sm:gap-4 px-4 backdrop-blur lg:px-8">
				<UButton
					class="lg:hidden"
					color="neutral"
					variant="ghost"
					icon="i-lucide-menu"
					:aria-label="$t('nav.open')"
					@click="isSidebarOpen = true"
				/>
				<UButton
					class="hidden lg:inline-flex"
					color="neutral"
					variant="ghost"
					:icon="isSidebarCollapsed ? 'i-lucide-panel-left-open' : 'i-lucide-panel-left-close'"
					:aria-label="$t(isSidebarCollapsed ? 'nav.show' : 'nav.hide')"
					@click="isSidebarCollapsed = !isSidebarCollapsed"
				/>
				<NavSearch :entries="entries" />
				<div class="ml-auto flex items-center gap-1">
					<LanguageSwitch />
					<ThemeSwitch />
				</div>
			</header>
			<main class="flex-1 p-4 lg:p-8">
				<slot />
			</main>
		</div>
	</div>
</template>
