import { describe, expect, it } from 'vitest'
import { canEditKeyLimits, statusChanges } from '../app/utils/users'

describe('statusChanges', () => {
	it('offers deleting only with its own permission', () => {
		expect(statusChanges('active', false)).toEqual(['suspended', 'banned'])
		expect(statusChanges('active', true)).toEqual(['suspended', 'banned', 'deleted'])
		expect(statusChanges('banned', true)).toEqual(['active', 'suspended', 'deleted'])
	})

	it('a deleted account is only brought back, and an unverified one is not activated by hand', () => {
		expect(statusChanges('deleted', true)).toEqual(['active'])
		expect(statusChanges('pending_verification', false)).toEqual(['suspended', 'banned'])
	})
})

describe('canEditKeyLimits', () => {
	const key = { id: '1', prefix: 'abc', name: 'Shop', status: 'active', expires_at: null, last_used_at: null, created_at: '', daily_quota: null, monthly_quota: 5 } as const

	it('needs a key that can still work and its current caps', () => {
		expect(canEditKeyLimits(key)).toBe(true)
		expect(canEditKeyLimits({ ...key, status: 'revoked' })).toBe(false)
		expect(canEditKeyLimits({ ...key, daily_quota: undefined })).toBe(false)
	})
})
