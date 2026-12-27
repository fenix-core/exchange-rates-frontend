import { describe, expect, it } from 'vitest'
import { apiProblemCode, isWebhookUrl, parseCodes, toggled } from '../app/utils/notifications'
import { apiProblem } from '../server/utils/api'

describe('isWebhookUrl', () => {
	it.each(['https://erp.example/hook', ' https://10.0.0.5:8443/x '])('accepts %s', (url) => {
		expect(isWebhookUrl(url)).toBe(true)
	})

	it.each(['', 'erp.example', 'http://erp.example', 'https://user:pw@erp.example', 'javascript:alert(1)', `https://a.example/${'x'.repeat(2048)}`])('rejects %s', (url) => {
		expect(isWebhookUrl(url)).toBe(false)
	})
})

describe('parseCodes', () => {
	it('splits on commas and spaces and drops duplicates', () => {
		expect(parseCodes(' ve_bcv, co_trm  ve_bcv;')).toEqual(['ve_bcv', 'co_trm'])
		expect(parseCodes('  ')).toEqual([])
	})
})

describe('toggled', () => {
	it('adds once and removes', () => {
		expect(toggled(['a'], 'a', true)).toEqual(['a'])
		expect(toggled(['a', 'b'], 'a', false)).toEqual(['b'])
	})
})

describe('API problem codes', () => {
	it('reads the code from the API and from the BFF', () => {
		expect(apiProblem({ data: { type: 'https://api.example/errors/webhooks-unavailable' } })).toBe('webhooks-unavailable')
		expect(apiProblem(new Error('network'))).toBeUndefined()
		expect(apiProblemCode({ data: { data: { problem: 'invalid-body' } } })).toBe('invalid-body')
		expect(apiProblemCode(null)).toBeUndefined()
	})
})
