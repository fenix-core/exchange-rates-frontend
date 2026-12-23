// Sent with every production response. This app holds management sessions, so
// no third-party origin may load code, receive requests or frame it (ADR 0002).
// 'unsafe-inline' is needed by Nuxt's inline config script and Nuxt UI styles.
const contentSecurityPolicy = [
	"default-src 'self'",
	"script-src 'self' 'unsafe-inline'",
	"style-src 'self' 'unsafe-inline'",
	"img-src 'self' data:",
	"font-src 'self'",
	"connect-src 'self'",
	"object-src 'none'",
	"base-uri 'none'",
	"form-action 'self'",
	"frame-ancestors 'none'",
].join('; ')

export const securityHeaders: Record<string, string> = {
	'content-security-policy': contentSecurityPolicy,
	'referrer-policy': 'no-referrer',
	'x-content-type-options': 'nosniff',
	'x-frame-options': 'DENY',
	'x-robots-tag': 'noindex, nofollow',
}
