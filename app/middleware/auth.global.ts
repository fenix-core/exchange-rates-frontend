export default defineNuxtRouteMiddleware(async (to) => {
	const { user, restore } = useAuth()
	if (!user.value) {
		try {
			await restore()
		}
		catch {
			// The login page must open even when the API is down.
			if (!isPublicPath(to.path)) {
				return abortNavigation(createError({ statusCode: 502, statusMessage: 'No se pudo contactar el servicio', fatal: true }))
			}
		}
	}
	if (!user.value && !isPublicPath(to.path)) {
		return navigateTo({ path: '/login', query: to.fullPath === '/' ? {} : { redirect: to.fullPath } })
	}
	if (user.value && isPublicPath(to.path)) {
		return navigateTo(safeRedirect(to.query.redirect))
	}
	const { permission } = to.meta
	if (permission && !user.value?.permissions.includes(permission)) {
		return abortNavigation(createError({ statusCode: 403, statusMessage: 'No tienes permiso para ver esta página', fatal: true }))
	}
})
