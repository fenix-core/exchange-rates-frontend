import type { Action } from './utils/permissions'

declare module '#app' {
	interface PageMeta {
		// What the account must be allowed to do to open the page.
		action?: Action
	}
}

declare module 'vue-router' {
	interface RouteMeta {
		action?: Action
	}
}
