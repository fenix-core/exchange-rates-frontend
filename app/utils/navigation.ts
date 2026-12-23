// Every page needs a session except these.
const PUBLIC_PATHS = ['/login']

export function isPublicPath(path: string): boolean {
	return PUBLIC_PATHS.includes(path.replace(/\/+$/, ''))
}

// Only paths of this app: `?redirect=` must not send users to another site.
export function safeRedirect(target: unknown): string {
	return typeof target === 'string' && /^\/(?![/\\])/.test(target) ? target : '/'
}
