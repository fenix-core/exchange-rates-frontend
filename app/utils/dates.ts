// Fixed time zone so server and client render the same text (no hydration
// mismatch) and visitors abroad still see Caracas time, which is what the
// BCV publishes in.
const TIME_ZONE = 'America/Caracas'

const dateFormatter = new Intl.DateTimeFormat('es-VE', {
	timeZone: TIME_ZONE,
	weekday: 'long',
	day: 'numeric',
	month: 'long',
	year: 'numeric',
})

const dateTimeFormatter = new Intl.DateTimeFormat('es-VE', {
	timeZone: TIME_ZONE,
	day: 'numeric',
	month: 'short',
	hour: 'numeric',
	minute: '2-digit',
})

function parse(value: string | null | undefined): Date | null {
	if (!value) {
		return null
	}
	const date = new Date(value)
	return Number.isNaN(date.getTime()) ? null : date
}

export function formatDate(value: string | null | undefined): string {
	const date = parse(value)
	return date ? dateFormatter.format(date) : '—'
}

export function formatDateTime(value: string | null | undefined): string {
	const date = parse(value)
	return date ? dateTimeFormatter.format(date) : '—'
}
