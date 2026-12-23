declare module '#app' {
	interface PageMeta {
		// Staff permission needed to open the page.
		permission?: string
	}
}

declare module 'vue-router' {
	interface RouteMeta {
		permission?: string
	}
}

export {}
