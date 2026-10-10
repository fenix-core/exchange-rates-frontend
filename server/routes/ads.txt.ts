// AdSense requires /ads.txt to list the publisher id; generated from config so
// the same image serves any environment.
export default defineEventHandler((event) => {
	const client = useRuntimeConfig().public.adsenseClient
	if (!client) {
		throw createError({ statusCode: 404 })
	}
	const publisherId = client.replace(/^ca-/, '')
	setHeader(event, 'content-type', 'text/plain; charset=utf-8')
	return `google.com, ${publisherId}, DIRECT, f08c47fec0942fa0\n`
})
