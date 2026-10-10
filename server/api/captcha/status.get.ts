export default defineEventHandler(async (event) => {
	setHeader(event, 'cache-control', 'no-store')
	return {
		enabled: isCaptchaEnabled(),
		human: await isHuman(event),
	}
})
