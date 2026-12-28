import { describe, expect, it } from 'vitest'
import { keepDefaultRole } from '../app/utils/roles'

describe('default role', () => {
	it('stays while the role is still assigned', () => {
		expect(keepDefaultRole(['user_manager', 'read_only_auditor'], 'read_only_auditor')).toBe('read_only_auditor')
	})

	it('moves to the first assigned role otherwise', () => {
		expect(keepDefaultRole(['user_manager'], 'read_only_auditor')).toBe('user_manager')
		expect(keepDefaultRole(['user_manager'], null)).toBe('user_manager')
	})

	it('is empty without roles', () => {
		expect(keepDefaultRole([], 'user_manager')).toBeNull()
	})
})
