import { describe, expect, it } from 'vitest'
import { COUNTRIES } from '../shared/utils/catalog'
import { CalculatorError, evaluateExpression, parseLocaleNumber, type CalculatorContext } from '../app/utils/calculator'
import { Decimal, formatAmount } from '../app/utils/decimal'

const venezuela = COUNTRIES.find(country => country.code === 've')!

function context(overrides: Partial<CalculatorContext> = {}): CalculatorContext {
	return {
		baseCurrency: 'VES',
		defaultCurrency: 'USD',
		currencies: venezuela.currencies,
		rates: { USD: new Decimal('1000'), EUR: new Decimal('1200') },
		...overrides,
	}
}

function totals(expression: string, overrides: Partial<CalculatorContext> = {}) {
	const result = evaluateExpression(expression, context(overrides))
	return Object.fromEntries(Object.entries(result.totals).map(([code, value]) => [code, value.toFixed(2)]))
}

describe('parseLocaleNumber', () => {
	it.each([
		['100', '100'],
		['1.000', '1000'],
		['1,000', '1000'],
		['1.234.567', '1234567'],
		['1.234,56', '1234.56'],
		['1,234.56', '1234.56'],
		['1,5', '1.5'],
		['12.5', '12.5'],
		['0,500', '0.5'],
		['1234.567', '1234.567'],
	])('%s → %s', (text, expected) => {
		expect(parseLocaleNumber(text).toString()).toBe(expected)
	})
})

describe('evaluateExpression', () => {
	it('adds dollars and bolívares (the README example)', () => {
		expect(totals('100$+1000Bs')).toMatchObject({ USD: '101.00', VES: '101000.00' })
	})

	it('accepts prefix symbols, words and spaces', () => {
		expect(totals('$100 + 1.000 bs')).toMatchObject({ USD: '101.00' })
		expect(totals('100 dólares + 1000 bolívares')).toMatchObject({ USD: '101.00' })
		expect(totals('100 USD + 1000 VES')).toMatchObject({ USD: '101.00' })
	})

	it('mixes three currencies', () => {
		// 10€ = 12.000 Bs, 10$ = 10.000 Bs, 1.000 Bs → 23.000 Bs
		expect(totals('10€ + 10$ + 1000bs')).toMatchObject({ VES: '23000.00', USD: '23.00' })
	})

	it('reads bare numbers in the default currency', () => {
		expect(totals('100 + 1000bs')).toMatchObject({ USD: '101.00' })
		expect(totals('500', { defaultCurrency: 'VES' })).toMatchObject({ USD: '0.50' })
	})

	it('supports multiplication, division and parentheses', () => {
		expect(totals('3 x 25$')).toMatchObject({ USD: '75.00' })
		expect(totals('(100$ + 1000bs) / 2')).toMatchObject({ USD: '50.50' })
		expect(totals('-10$ + 20$')).toMatchObject({ USD: '10.00' })
	})

	it('keeps full precision until display', () => {
		const result = evaluateExpression('1bs', context({ rates: { USD: new Decimal('3') } }))
		expect(result.totals.USD!.times(3).toFixed(20)).toBe('1.00000000000000000000')
	})

	it('reports what it understood', () => {
		const result = evaluateExpression('100$+1.000,5Bs', context())
		expect(result.interpretation).toBe('100 $ + 1.000,5 Bs')
		expect(result.usedCurrencies).toEqual(['USD', 'VES'])
	})

	it.each([
		['', 'Escribe una operación'],
		['100$ * 2bs', 'multiplicar dos montos'],
		['100$ / 0', 'División entre cero'],
		['10 / 5$', 'dividir un número'],
		['100 yenes', 'Moneda desconocida'],
		['(100$ + 1', 'paréntesis'],
		['10₮', 'No hay tasa disponible para USDT'],
		['$100€', 'dos monedas'],
	])('rejects %j', (expression, message) => {
		expect(() => evaluateExpression(expression, context())).toThrowError(CalculatorError)
		expect(() => evaluateExpression(expression, context())).toThrowError(message)
	})
})

describe('formatAmount', () => {
	it('groups thousands with dots and uses comma decimals', () => {
		expect(formatAmount(new Decimal('101000'))).toBe('101.000,00')
		expect(formatAmount(new Decimal('-1234567.891'))).toBe('-1.234.567,89')
		expect(formatAmount(new Decimal('-0.001'))).toBe('0,00')
	})
})
