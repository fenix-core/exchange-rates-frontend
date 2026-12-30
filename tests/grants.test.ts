import { describe, expect, it } from 'vitest'
import { canGrant } from '../app/utils/roles'

describe('canGrant', () => {
	it('only what one has can be granted, along with what it needs', () => {
		const allowed = ['users:read', 'users:delete', 'webhooks:test']
		expect(canGrant('users:read', allowed)).toBe(true)
		expect(canGrant('users:status', allowed)).toBe(false)
		expect(canGrant('users:delete', allowed)).toBe(false)
		expect(canGrant('users:delete', [...allowed, 'users:status'])).toBe(true)
		expect(canGrant('webhooks:test', allowed)).toBe(false)
	})
})
