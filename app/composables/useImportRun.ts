import type { ImportDetail } from '#shared/types/admin'

// A file of the browser, or the name of one the source publishes.
export interface ImportItem {
	// Unique in the list; for a file of the source, the one the API expects.
	name: string
	label: string
	file?: File
}

export interface ImportOutcome {
	running: boolean
	validated?: ImportDetail
	imported?: ImportDetail
	// Message key.
	error?: string
}

const POLL_MS = 1000
const MAX_FAILED_POLLS = 5

// Sends files one at a time and follows each job until it ends. One that fails
// does not stop the rest.
export function useImportRun() {
	const api = useApi()
	const running = ref(false)
	const outcomes = ref<Record<string, ImportOutcome>>({})
	let stopped = false
	onScopeDispose(() => stopped = true)

	async function start(provider: string, item: ImportItem, dryRun: boolean): Promise<number> {
		const base = `/api/admin/providers/${provider}`
		let started: { data: { import_id: number } }
		if (item.file) {
			const body = new FormData()
			body.append('format', 'native')
			body.append('dry_run', String(dryRun))
			body.append('file', item.file)
			started = await api(`${base}/import`, { method: 'POST', body })
		}
		else {
			started = await api(`${base}/history-files/import`, { method: 'POST', body: { file: item.name, dry_run: dryRun } })
		}
		return started.data.import_id
	}

	async function follow(id: number): Promise<ImportDetail | undefined> {
		let failures = 0
		while (!stopped && failures < MAX_FAILED_POLLS) {
			try {
				const { data } = await api<{ data: ImportDetail }>(`/api/admin/imports/${id}`)
				if (isFinished(data.status)) {
					return data
				}
				failures = 0
			}
			catch {
				failures++
			}
			await new Promise(resolve => setTimeout(resolve, POLL_MS))
		}
	}

	async function run(provider: string, items: ImportItem[], dryRun: boolean) {
		running.value = true
		for (const item of items) {
			if (stopped) {
				break
			}
			const outcome: ImportOutcome = { running: true, validated: dryRun ? undefined : outcomes.value[item.name]?.validated }
			outcomes.value[item.name] = outcome
			const current = outcomes.value[item.name]!
			try {
				const job = await follow(await start(provider, item, dryRun))
				if (!job) {
					current.error = 'imports.statusFailed'
				}
				else if (dryRun) {
					current.validated = job
				}
				else {
					current.imported = job
				}
			}
			catch (error) {
				current.error = importProblem(apiProblemCode(error), (error as { status?: number }).status, !item.file)
			}
			current.running = false
		}
		running.value = false
	}

	function reset() {
		outcomes.value = {}
	}

	return { running, outcomes, run, reset }
}
