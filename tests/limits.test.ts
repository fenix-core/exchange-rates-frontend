import { describe, expect, it } from 'vitest'
import { ownQuota, toDateInput, trialEndFromInput } from '../app/utils/limits'

describe('ownQuota', () => {
	it('treats values equal to the plan as inherited', () => {
		expect(ownQuota(100, 100)).toBeNull()
		expect(ownQuota(null, null)).toBeNull()
		expect(ownQuota(500, 100)).toBe(500)
		expect(ownQuota(0, 100)).toBe(0)
		expect(ownQuota(500, null)).toBe(500)
	})
})

describe('trial end', () => {
	const original = '2026-12-24T02:30:00Z'

	it('shows the day in Venezuela', () => {
		expect(toDateInput(original)).toBe('2026-12-23')
		expect(toDateInput(null)).toBe('')
	})

	it('keeps the original time unless the day changes', () => {
		expect(trialEndFromInput('2026-12-23', original)).toBe(original)
		expect(trialEndFromInput('2026-12-31', original)).toBe('2027-01-01T03:59:59.000Z')
		expect(trialEndFromInput('', original)).toBeNull()
		expect(trialEndFromInput('', null)).toBeNull()
	})
})
