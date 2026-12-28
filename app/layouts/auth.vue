<template>
	<div class="grid min-h-dvh bg-default lg:grid-cols-2">
		<aside class="relative hidden overflow-hidden bg-linear-to-br from-teal-700 to-teal-950 lg:flex">
			<div class="absolute -left-24 -top-24 size-96 rounded-full bg-teal-400/20 blur-3xl" />
			<div class="absolute -bottom-10 right-0 size-96 rounded-full bg-emerald-300/10 blur-3xl" />
			<div class="relative flex w-full flex-col justify-between p-12 text-white">
				<BrandLogo />
				<div class="max-w-md">
					<p class="text-4xl font-extrabold leading-tight">
						{{ $t('app.heading') }}
					</p>
					<p class="mt-4 text-teal-100/90">
						{{ $t('app.tagline') }}
					</p>
				</div>
				<span class="text-xs opacity-70">© {{ new Date().getFullYear() }} Fenix Core</span>
			</div>
		</aside>
		<main class="relative flex items-center justify-center p-6 lg:p-12">
			<div class="absolute right-4 top-4 flex items-center gap-1">
				<LanguageSwitch />
				<ThemeSwitch />
			</div>
			<div class="w-full max-w-md">
				<BrandLogo class="mb-8 lg:hidden" />
				<slot />
			</div>
		</main>
	</div>
</template>
