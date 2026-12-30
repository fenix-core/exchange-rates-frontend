import { describe, expect, it } from 'vitest'
import { isNameTaken } from '../app/utils/roles'

describe('isNameTaken', () => {
	it('ignores case and surrounding spaces', () => {
		expect(isNameTaken(' AUDITOR ', ['Auditor', 'Soporte'])).toBe(true)
		expect(isNameTaken('Auditor 2', ['Auditor', 'Soporte'])).toBe(false)
	})
})
