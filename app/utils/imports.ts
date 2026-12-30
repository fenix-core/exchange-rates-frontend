import type { HistoryFile, ImportDetail, ImportStatus } from '#shared/types/admin'

// `label` is a message key.
export const IMPORT_STATUS: Record<ImportStatus, { label: string, color: 'success' | 'warning' | 'error' | 'neutral' }> = {
	pending: { label: 'imports.pending', color: 'neutral' },
	processing: { label: 'imports.processing', color: 'neutral' },
	completed: { label: 'imports.completed', color: 'success' },
	partial: { label: 'imports.partial', color: 'warning' },
	failed: { label: 'imports.failed', color: 'error' },
}

const QUARTERS = ['I', 'II', 'III', 'IV']

export function quarterName(file: HistoryFile): string {
	return QUARTERS[file.quarter - 1] ?? String(file.quarter)
}

export function isFinished(status: ImportStatus): boolean {
	return status !== 'pending' && status !== 'processing'
}

export interface ImportCounts {
	// Null on imports older than these counts.
	added: number | null
	changed: number | null
	unchanged: number | null
	errors: number
	skipped: number
}

// What a finished job found. A whole sheet that cannot be read is an error
// without failed rows, so errors are counted from the log when it is complete.
export function importCounts(job: ImportDetail): ImportCounts {
	const logged = job.error_log?.errors.length ?? 0
	return {
		added: job.rates_new,
		changed: job.rates_changed,
		unchanged: job.rates_unchanged,
		errors: Math.max(job.rows_err, logged),
		skipped: job.error_log?.rows_skipped ?? 0,
	}
}

// Usable, but everything in it is already stored.
export function isUpToDate(validated: ImportDetail | undefined): boolean {
	return !!validated && validated.status !== 'failed' && validated.rows_ok > 0 && validated.rates_new === 0 && validated.rates_changed === 0
}

export function canImport(validated: ImportDetail | undefined): boolean {
	return !!validated && validated.status !== 'failed' && validated.rows_ok > 0 && !isUpToDate(validated)
}

const PROBLEMS: Record<string, string> = {
	'native-format-header-mismatch': 'imports.headerMismatch',
	'native-format-unreadable': 'imports.unreadable',
	'native-format-no-version': 'imports.noFormat',
}

// Message key for a file the API did not accept.
export function importProblem(problem: string | undefined, status: number | undefined, fromSource: boolean): string {
	if (problem && PROBLEMS[problem]) {
		return PROBLEMS[problem]
	}
	if (status === 413) {
		return 'imports.tooLarge'
	}
	return fromSource && status === 502 ? 'imports.sourceFailed' : 'imports.startFailed'
}
