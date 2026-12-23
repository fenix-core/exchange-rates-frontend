export interface NavLeaf {
	label: string
	icon: string
	to: string
	permission?: string
}

export interface NavGroup {
	key: string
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
	{ label: 'Inicio', icon: 'i-lucide-layout-dashboard', to: '/' },
	{
		key: 'billing',
		label: 'Facturación',
		icon: 'i-lucide-credit-card',
		children: [
			{ label: 'Planes', icon: 'i-lucide-layers', to: '/plans', permission: 'billing:read' },
		],
	},
	{
		key: 'security',
		label: 'Seguridad',
		icon: 'i-lucide-shield',
		children: [
			{ label: 'Usuarios', icon: 'i-lucide-users', to: '/users', permission: 'users:read' },
			{ label: 'Roles', icon: 'i-lucide-key-round', to: '/roles', permission: 'users:read' },
		],
	},
]

// Entries the account can open; a group without visible views disappears.
export function visibleNav(entries: NavEntry[], permissions: string[]): NavEntry[] {
	const allowed = (leaf: NavLeaf) => !leaf.permission || permissions.includes(leaf.permission)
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

export function searchNav(entries: NavEntry[], query: string): NavLeaf[] {
	const normalize = (text: string) => text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()
	const wanted = normalize(query.trim())
	if (!wanted) {
		return []
	}
	return entries
		.flatMap(entry => (isNavGroup(entry) ? entry.children : [entry]))
		.filter(leaf => normalize(leaf.label).includes(wanted))
}
