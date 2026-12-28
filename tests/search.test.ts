import { describe, expect, it } from 'vitest'
import { matchesSearch } from '../app/utils/search'

describe('matchesSearch', () => {
	it('ignores case and accents in any of the texts', () => {
		expect(matchesSearch(' FACTURACION ', ['billing_manager', 'Gestor de facturación'])).toBe(true)
		expect(matchesSearch('auditor', ['Gestor de usuarios'])).toBe(false)
	})

	it('matches everything without a query', () => {
		expect(matchesSearch('  ', ['Auditor'])).toBe(true)
	})
})
