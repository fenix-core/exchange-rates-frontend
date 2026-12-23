// CSRF check for state-changing requests, on top of the SameSite=Strict cookie.
// Browsers always send Origin on non-GET requests, so a missing one is rejected.
export function isSameOrigin(origin: string | undefined, host: string | undefined): boolean {
	if (!origin || !host) {
		return false
	}
	try {
		return new URL(origin).host === host
	}
	catch {
		return false
	}
}
