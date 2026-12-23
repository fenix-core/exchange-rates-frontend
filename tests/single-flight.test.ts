import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createSingleFlight } from '../server/utils/single-flight'

describe('createSingleFlight', () => {
	beforeEach(() => {
		vi.useFakeTimers()
	})
	afterEach(() => {
		vi.useRealTimers()
	})

	it('runs the task once for concurrent and shortly later callers', async () => {
		const once = createSingleFlight<string>(1000)
		const task = vi.fn(async () => 'tokens')
		expect(await Promise.all([once('a', task), once('a', task)])).toEqual(['tokens', 'tokens'])
		await once('a', task)
		expect(task).toHaveBeenCalledTimes(1)

		await vi.advanceTimersByTimeAsync(1000)
		await once('a', task)
		expect(task).toHaveBeenCalledTimes(2)
	})

	it('does not keep failures or mix keys', async () => {
		const once = createSingleFlight<string>(1000)
		await expect(once('a', async () => { throw new Error('down') })).rejects.toThrow('down')
		expect(await once('a', async () => 'recovered')).toBe('recovered')
		expect(await once('b', async () => 'other')).toBe('other')
	})
})
