import DecimalBase from 'decimal.js-light'

// Money never goes through `number` (same rule as ADR 0002 on the API side).
// 40 significant digits keeps chained conversions exact well past cents.
export const Decimal = DecimalBase.clone({ precision: 40, rounding: DecimalBase.ROUND_HALF_UP })
export type Decimal = InstanceType<typeof Decimal>

export function toDecimal(value: string | null | undefined): Decimal | null {
	if (value === null || value === undefined || value === '') {
		return null
	}
	try {
		return new Decimal(value)
	}
	catch {
		return null
	}
}

/** Venezuelan/Spanish formatting: `1.234.567,89`. */
export function formatAmount(value: Decimal, decimals = 2): string {
	const fixed = value.toFixed(decimals)
	const negative = fixed.startsWith('-')
	const [integerPart = '0', fractionPart] = (negative ? fixed.slice(1) : fixed).split('.')
	const grouped = integerPart.replace(/\B(?=(\d{3})+(?!\d))/g, '.')
	const body = fractionPart ? `${grouped},${fractionPart}` : grouped
	return negative && !/^[0.,]+$/.test(body) ? `-${body}` : body
}

/** Rates below 1 (inverted ones) need more decimals to be meaningful. */
export function formatRate(value: Decimal): string {
	return formatAmount(value, value.abs().lt(1) ? 6 : 2)
}
