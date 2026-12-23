// Liveness probe for the container; it does not check the API.
export default defineEventHandler(() => ({ status: 'ok' }))
