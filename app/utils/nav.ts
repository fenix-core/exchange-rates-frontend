import type { Action } from './permissions'
import { isAllowed } from './permissions'
import { matchesSearch } from './search'

export interface NavLeaf {
	// Message key.
	label: string
	icon: string
	to: string
	action?: Action
}

export interface NavGroup {
	key: string
	// Message key.
	label: string
	icon: string
	children: NavLeaf[]
}

export type NavEntry = NavLeaf | NavGroup

export function isNavGroup(entry: NavEntry): entry is NavGroup {
	return 'children' in entry
}

// Two-level menu (module → view). Add an entry only when its page exists.
export const NAV: NavEntry[] = [
	{ label: 'nav.home', icon: 'i-lucide-layout-dashboard', to: '/' },
	{
		key: 'rates',
		label: 'nav.rates',
		icon: 'i-lucide-chart-line',
		children: [
			{ label: 'nav.imports', icon: 'i-lucide-file-up', to: '/imports', action: 'imports:read' },
		],
	},
	{
		key: 'billing',
		label: 'nav.billing',
		icon: 'i-lucide-credit-card',
		children: [
			{ label: 'nav.plans', icon: 'i-lucide-layers', to: '/plans', action: 'plans:read' },
		],
	},
	{
		key: 'notifications',
		label: 'nav.notifications',
		icon: 'i-lucide-bell',
		children: [
			{ label: 'nav.webhooks', icon: 'i-lucide-webhook', to: '/webhooks', action: 'webhooks:read' },
			{ label: 'nav.policy', icon: 'i-lucide-radio-tower', to: '/notification-policy', action: 'notifications:read' },
		],
	},
	{
		key: 'security',
		label: 'nav.security',
		icon: 'i-lucide-shield',
		children: [
			{ label: 'nav.users', icon: 'i-lucide-users', to: '/users', action: 'users:read' },
			{ label: 'nav.roles', icon: 'i-lucide-key-round', to: '/roles', action: 'roles:read' },
		],
	},
]

// Entries the account can open; a group without visible views disappears.
export function visibleNav(entries: NavEntry[], permissions: string[]): NavEntry[] {
	const allowed = (leaf: NavLeaf) => !leaf.action || isAllowed(leaf.action, permissions)
	return entries.flatMap((entry): NavEntry[] => {
		if (!isNavGroup(entry)) {
			return allowed(entry) ? [entry] : []
		}
		const children = entry.children.filter(allowed)
		return children.length ? [{ ...entry, children }] : []
	})
}

export function isActivePath(to: string, path: string): boolean {
	return to === '/' ? path === '/' : path === to || path.startsWith(`${to}/`)
}

export function searchNav(entries: NavEntry[], query: string, translate: (key: string) => string): NavLeaf[] {
	if (!query.trim()) {
		return []
	}
	return entries
		.flatMap(entry => (isNavGroup(entry) ? entry.children : [entry]))
		.filter(leaf => matchesSearch(query, [translate(leaf.label)]))
}
