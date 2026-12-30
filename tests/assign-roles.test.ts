import { describe, expect, it } from 'vitest'
import { canAssignRole } from '../app/utils/roles'

describe('canAssignRole', () => {
	const billing = { code: 'billing_manager', permissions: ['billing:read', 'users:read'] }

	it('needs everything the role grants', () => {
		expect(canAssignRole(billing, 'user_manager', ['users:read', 'billing:read', 'roles:assign'])).toBe(true)
		expect(canAssignRole(billing, 'user_manager', ['users:read', 'roles:assign'])).toBe(false)
	})

	it('only the super administrator gives its own role, and any other', () => {
		expect(canAssignRole(billing, 'super_admin', [])).toBe(true)
		expect(canAssignRole({ code: 'super_admin', permissions: [] }, 'user_manager', ['roles:assign'])).toBe(false)
	})
})
