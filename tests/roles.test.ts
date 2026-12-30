import { describe, expect, it } from 'vitest'
import { canAssignOwnRoles, canChangeStatusOf, canEditRole, canGiveRole, canRemoveRole, groupPermissions, requiredPermissions, selectionState, togglePermissions } from '../app/utils/roles'

describe('role permissions', () => {
	it('are grouped by module, in the order of the API, viewing first', () => {
		expect(groupPermissions(['billing:read', 'users:status', 'users:read'])).toEqual([
			{ module: 'billing', permissions: ['billing:read'] },
			{ module: 'users', permissions: ['users:read', 'users:status'] },
		])
		expect(groupPermissions([])).toEqual([])
	})

	it('a group is checked, unchecked or in between', () => {
		const group = ['users:read', 'users:status']
		expect(selectionState([], group)).toBe(false)
		expect(selectionState(['users:read', 'providers:read'], group)).toBe('indeterminate')
		expect(selectionState(['users:status', 'users:read'], group)).toBe(true)
	})

	it('the super administrator is edited only by itself and keeps the way back', () => {
		expect(canEditRole('super_admin', 'super_admin')).toBe(true)
		expect(canEditRole('super_admin', 'user_manager')).toBe(false)
		expect(canEditRole('user_manager', 'super_admin')).toBe(true)
		expect(requiredPermissions('super_admin')).toEqual(['users:read', 'roles:read', 'roles:assign', 'roles:permissions'])
		expect(requiredPermissions('user_manager')).toEqual([])
	})

	it('own roles are changed only as super administrator, which stays', () => {
		expect(canAssignOwnRoles('super_admin')).toBe(true)
		expect(canAssignOwnRoles('user_manager')).toBe(false)
		expect(canAssignOwnRoles(null)).toBe(false)
		expect(canRemoveRole('super_admin', true, 'super_admin')).toBe(false)
		expect(canRemoveRole('user_manager', true, 'super_admin')).toBe(true)
	})

	it('only a super administrator gives or takes away that role', () => {
		expect(canGiveRole('super_admin', 'super_admin')).toBe(true)
		expect(canGiveRole('super_admin', 'user_manager')).toBe(false)
		expect(canGiveRole('billing_manager', 'user_manager')).toBe(true)
		expect(canRemoveRole('super_admin', false, 'super_admin')).toBe(true)
		expect(canRemoveRole('super_admin', false, 'user_manager')).toBe(false)
		expect(canRemoveRole('billing_manager', false, 'user_manager')).toBe(true)
	})

	it('only a super administrator changes the status of another', () => {
		expect(canChangeStatusOf(['user_manager', 'super_admin'], 'user_manager')).toBe(false)
		expect(canChangeStatusOf(['user_manager', 'super_admin'], 'super_admin')).toBe(true)
		expect(canChangeStatusOf(['billing_manager'], 'user_manager')).toBe(true)
		expect(canChangeStatusOf([], 'user_manager')).toBe(true)
	})

	it('toggling a group leaves the rest alone and repeats nothing', () => {
		expect(togglePermissions(['providers:read', 'users:read'], ['users:read', 'users:status'], true)).toEqual(['providers:read', 'users:read', 'users:status'])
		expect(togglePermissions(['providers:read', 'users:read'], ['users:read', 'users:status'], false)).toEqual(['providers:read'])
	})

	it('checking an action checks what it needs', () => {
		expect(togglePermissions([], ['webhooks:test'], true).sort()).toEqual(['webhooks:read', 'webhooks:test'])
		expect(togglePermissions([], ['roles:assign'], true).sort()).toEqual(['roles:assign', 'roles:read', 'users:read'])
		expect(togglePermissions([], ['users:delete'], true).sort()).toEqual(['users:delete', 'users:read', 'users:status'])
	})

	it('unchecking something unchecks what depends on it, except what is fixed', () => {
		const selected = ['users:read', 'users:status', 'users:delete', 'roles:read', 'roles:assign', 'billing:read']
		expect(togglePermissions(selected, ['users:status'], false)).toEqual(['users:read', 'roles:read', 'roles:assign', 'billing:read'])
		expect(togglePermissions(selected, ['users:read'], false)).toEqual(['roles:read', 'billing:read'])
		expect(togglePermissions(selected, selected, false, ['users:read', 'roles:read'])).toEqual(['users:read', 'roles:read'])
	})
})
