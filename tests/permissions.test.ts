import { describe, expect, it } from 'vitest'
import { ACTION_PERMISSIONS, isAllowed } from '../app/utils/permissions'

describe('isAllowed', () => {
	it('checks the API permission behind each action', () => {
		expect(isAllowed('webhooks:read', ['webhooks:read'])).toBe(true)
		expect(isAllowed('webhooks:create', ['webhooks:read', 'providers:write'])).toBe(false)
		expect(isAllowed('users:roles', ['users:read', 'roles:read', 'roles:permissions'])).toBe(false)
		expect(isAllowed('users:read', [])).toBe(false)
	})

	it('no two actions share a permission', () => {
		const permissions = Object.values(ACTION_PERMISSIONS)
		expect(new Set(permissions).size).toBe(permissions.length)
	})
})
