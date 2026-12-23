import { describe, expect, it } from 'vitest'
import { isPublicPath, safeRedirect } from '../app/utils/navigation'
import { securityHeaders } from '../config/security-headers'
import { isSameOrigin } from '../server/utils/same-origin'

describe('securityHeaders', () => {
	const csp = securityHeaders['content-security-policy'] ?? ''

	it('allows no external origin and no framing', () => {
		expect(csp).toContain("default-src 'self'")
		expect(csp).toContain("frame-ancestors 'none'")
		expect(csp).not.toMatch(/https?:|\*/)
	})
})

describe('isPublicPath', () => {
	it('leaves only the login page open', () => {
		expect(isPublicPath('/login')).toBe(true)
		expect(isPublicPath('/login/')).toBe(true)
		expect(isPublicPath('/')).toBe(false)
		expect(isPublicPath('/login/other')).toBe(false)
	})
})

describe('safeRedirect', () => {
	it('keeps paths of this app', () => {
		expect(safeRedirect('/users?page=2')).toBe('/users?page=2')
	})

	it.each(['https://evil.example', '//evil.example', '/\\evil.example', 'javascript:alert(1)', undefined, ['/a']])(
		'falls back to the home page for %s',
		(target) => {
			expect(safeRedirect(target)).toBe('/')
		},
	)
})

describe('isSameOrigin', () => {
	it('compares host and port', () => {
		expect(isSameOrigin('https://admin.example.com', 'admin.example.com')).toBe(true)
		expect(isSameOrigin('http://localhost:3000', 'localhost:3000')).toBe(true)
		expect(isSameOrigin('https://evil.example', 'admin.example.com')).toBe(false)
	})

	it('rejects missing or malformed origins', () => {
		expect(isSameOrigin(undefined, 'admin.example.com')).toBe(false)
		expect(isSameOrigin('null', 'admin.example.com')).toBe(false)
	})
})
