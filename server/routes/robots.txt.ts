export default defineEventHandler((event) => {
	const siteUrl = useRuntimeConfig().public.siteUrl.replace(/\/$/, '')
	setHeader(event, 'content-type', 'text/plain; charset=utf-8')
	return `User-agent: *\nDisallow: /api/\nAllow: /\n\nSitemap: ${siteUrl}/sitemap.xml\n`
})
