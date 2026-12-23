import { describe, expect, it } from 'vitest'
import { isAllowed } from '../app/utils/permissions'

describe('isAllowed', () => {
	it('checks the API permission behind each action', () => {
		expect(isAllowed('webhooks:read', ['providers:read'])).toBe(true)
		expect(isAllowed('webhooks:create', ['providers:read'])).toBe(false)
		expect(isAllowed('users:roles', ['users:read', 'users:write'])).toBe(false)
		expect(isAllowed('users:read', [])).toBe(false)
	})
})
