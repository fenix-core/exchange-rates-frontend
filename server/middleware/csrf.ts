import { isSameOrigin } from '../utils/same-origin'

export default defineEventHandler((event) => {
	if (!event.path.startsWith('/api/') || event.method === 'GET' || event.method === 'HEAD') {
		return
	}
	if (!isSameOrigin(getHeader(event, 'origin'), getHeader(event, 'host'))) {
		throw createError({ statusCode: 403, statusMessage: 'Cross-origin request rejected' })
	}
})
