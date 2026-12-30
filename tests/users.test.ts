import { describe, expect, it } from 'vitest'
import { isPasswordLength } from '../app/utils/users'

describe('isPasswordLength', () => {
	it('counts characters, with the limits of the API', () => {
		expect(isPasswordLength('a'.repeat(9))).toBe(false)
		expect(isPasswordLength('a'.repeat(10))).toBe(true)
		expect(isPasswordLength('a'.repeat(128))).toBe(true)
		expect(isPasswordLength('a'.repeat(129))).toBe(false)
		expect(isPasswordLength('🔑'.repeat(5))).toBe(false)
	})
})
