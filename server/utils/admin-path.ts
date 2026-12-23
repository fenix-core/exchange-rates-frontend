// Turns the path after `/api/admin/` into an API path. Only plain segments are
// accepted, so a request can never leave the API's `/admin/` tree.
export function adminApiPath(path: string | undefined): string | null {
	return path && /^[\w-]+(?:\/[\w-]+)*$/.test(path) ? `/admin/${path}` : null
}
