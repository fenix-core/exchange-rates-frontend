// Runs `task` once per key: concurrent callers share the same promise, and a
// successful result keeps being served for `keepMs`. Failures are not kept.
export function createSingleFlight<T>(keepMs: number) {
	const entries = new Map<string, Promise<T>>()

	return (key: string, task: () => Promise<T>): Promise<T> => {
		const current = entries.get(key)
		if (current) {
			return current
		}
		const promise = task()
		entries.set(key, promise)
		promise.then(
			() => setTimeout(() => entries.delete(key), keepMs),
			() => entries.delete(key),
		)
		return promise
	}
}
