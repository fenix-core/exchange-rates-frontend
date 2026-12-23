import { describe, expect, it } from 'vitest'
import { isActivePath, isNavGroup, NAV, searchNav, visibleNav } from '../app/utils/nav'
import { adminApiPath } from '../server/utils/admin-path'

describe('visibleNav', () => {
	it('hides views without permission and the modules left empty', () => {
		expect(visibleNav(NAV, []).some(isNavGroup)).toBe(false)
		const security = visibleNav(NAV, ['users:read']).filter(isNavGroup)[0]
		expect(security?.children.map(view => view.to)).toEqual(['/users', '/roles'])
	})
})

describe('isActivePath', () => {
	it('matches the view and its subpages only', () => {
		expect(isActivePath('/users', '/users/42')).toBe(true)
		expect(isActivePath('/users', '/users-export')).toBe(false)
		expect(isActivePath('/', '/users')).toBe(false)
	})
})

describe('searchNav', () => {
	it('ignores case and accents', () => {
		expect(searchNav(NAV, 'USUÁR').map(view => view.to)).toEqual(['/users'])
		expect(searchNav(NAV, '  ')).toEqual([])
	})
})

describe('adminApiPath', () => {
	it('builds paths under /admin', () => {
		expect(adminApiPath('users/3f2a-11/staff-roles')).toBe('/admin/users/3f2a-11/staff-roles')
	})

	it.each(['', '../me', 'users/../../me', 'users//x', '/users', 'users/%2e%2e', 'http://evil.example', undefined])('rejects %s', (path) => {
		expect(adminApiPath(path)).toBeNull()
	})
})
