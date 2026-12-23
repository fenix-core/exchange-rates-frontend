// The API stores quotas as 32-bit integers.
export const MAX_QUOTA = 2_147_483_647

const TIME_ZONE = 'America/Caracas'
// Venezuela has no daylight saving time.
const UTC_OFFSET = '-04:00'

const numberFormat = new Intl.NumberFormat('es-VE')
const dateFormat = new Intl.DateTimeFormat('en-CA', { timeZone: TIME_ZONE, year: 'numeric', month: '2-digit', day: '2-digit' })

export function formatQuota(quota: number | null): string {
	return quota === null ? 'Ilimitado' : numberFormat.format(quota)
}

// The API only returns the effective quota. A value equal to the plan's is
// taken as inherited (`null`), so later plan changes keep reaching the user.
export function ownQuota(effective: number | null, planQuota: number | null): number | null {
	return effective === planQuota ? null : effective
}

// Calendar day (YYYY-MM-DD) in Venezuela, as used by date inputs.
export function toDateInput(value: string | null): string {
	return value ? dateFormat.format(new Date(value)) : ''
}

// End of the chosen day. An untouched date keeps its original time.
export function trialEndFromInput(date: string, original: string | null): string | null {
	if (date === toDateInput(original)) {
		return original
	}
	return date ? new Date(`${date}T23:59:59${UTC_OFFSET}`).toISOString() : null
}
