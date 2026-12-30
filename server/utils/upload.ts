// Same cap as the API's upload route.
export const MAX_UPLOAD_BYTES = 50 * 1024 * 1024

const UPLOAD_PATH = /^\/admin\/providers\/[\w-]+\/import$/

// The only admin route that receives a file instead of JSON.
export function isUploadPath(method: string, path: string): boolean {
	return method === 'POST' && UPLOAD_PATH.test(path)
}

// Status to reject an upload with before reading it, or `null` to accept it.
export function uploadRejection(contentType: string | undefined, contentLength: string | undefined): number | null {
	if (!contentType?.startsWith('multipart/form-data;')) {
		return 415
	}
	if (!contentLength || !/^\d+$/.test(contentLength)) {
		return 411
	}
	return Number(contentLength) > MAX_UPLOAD_BYTES ? 413 : null
}
