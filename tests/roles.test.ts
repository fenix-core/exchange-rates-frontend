import { describe, expect, it } from 'vitest'
import { canEditRole, groupPermissions, requiredPermissions, selectionState, togglePermissions } from '../app/utils/roles'

describe('role permissions', () => {
	it('are grouped by module, in the order of the API', () => {
		expect(groupPermissions(['billing:read', 'users:read', 'users:write'])).toEqual([
			{ module: 'billing', permissions: ['billing:read'] },
			{ module: 'users', permissions: ['users:read', 'users:write'] },
		])
		expect(groupPermissions([])).toEqual([])
	})

	it('a group is checked, unchecked or in between', () => {
		const group = ['users:read', 'users:write']
		expect(selectionState([], group)).toBe(false)
		expect(selectionState(['users:read', 'audit:read'], group)).toBe('indeterminate')
		expect(selectionState(['users:write', 'users:read'], group)).toBe(true)
	})

	it('the super administrator is edited only by itself and keeps the way back', () => {
		expect(canEditRole('super_admin', 'super_admin')).toBe(true)
		expect(canEditRole('super_admin', 'user_manager')).toBe(false)
		expect(canEditRole('user_manager', 'super_admin')).toBe(true)
		expect(requiredPermissions('super_admin')).toEqual(['users:read', 'roles:write'])
		expect(requiredPermissions('user_manager')).toEqual([])
	})

	it('toggling a group leaves the rest alone and repeats nothing', () => {
		expect(togglePermissions(['audit:read', 'users:read'], ['users:read', 'users:write'], true)).toEqual(['audit:read', 'users:read', 'users:write'])
		expect(togglePermissions(['audit:read', 'users:read'], ['users:read', 'users:write'], false)).toEqual(['audit:read'])
	})
})
