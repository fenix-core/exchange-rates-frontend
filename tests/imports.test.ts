import type { ImportDetail } from '../shared/types/admin'
import { describe, expect, it } from 'vitest'
import { canImport, importCounts, importProblem, isFinished, isUpToDate, quarterName } from '../app/utils/imports'
import { isUploadPath, MAX_UPLOAD_BYTES, uploadRejection } from '../server/utils/upload'

const job = (changes: Partial<ImportDetail>): ImportDetail => ({
	id: 1, filename: 'a.xls', dry_run: true, status: 'completed', rows_total: 50, rows_ok: 10, rows_err: 0,
	rates_new: 7, rates_changed: 1, rates_unchanged: 2, error_log: null, change_log: null, ...changes,
})
const sheetError = { sheet: '02102026', row_n: 0, column: null, value: null, message: 'no date' }

describe('imports', () => {
	it('counts the sheets that could not be read as errors', () => {
		expect(importCounts(job({ error_log: { errors: [sheetError], truncated: false, rows_skipped: 40 } }))).toMatchObject({ errors: 1, skipped: 40 })
		expect(importCounts(job({ rows_err: 1500, error_log: { errors: [sheetError], truncated: true, rows_skipped: 0 } })).errors).toBe(1500)
		expect(importCounts(job({}))).toEqual({ added: 7, changed: 1, unchanged: 2, errors: 0, skipped: 0 })
	})

	it('only files with something usable go on to the import', () => {
		expect(canImport(job({}))).toBe(true)
		expect(canImport(job({ status: 'partial' }))).toBe(true)
		expect(canImport(job({ status: 'failed' }))).toBe(false)
		expect(canImport(job({ rows_ok: 0 }))).toBe(false)
		expect(canImport(undefined)).toBe(false)
	})

	it('a file whose rates are all stored has nothing to import', () => {
		const same = job({ rates_new: 0, rates_changed: 0, rates_unchanged: 10 })
		expect([isUpToDate(same), canImport(same)]).toEqual([true, false])
		expect(isUpToDate(job({ rates_new: 0 }))).toBe(false)
		expect(isUpToDate(job({ rates_new: null, rates_changed: null, rates_unchanged: null }))).toBe(false)
	})

	it('explains why a file was not accepted', () => {
		expect(importProblem('native-format-header-mismatch', 400, false)).toBe('imports.headerMismatch')
		expect(importProblem(undefined, 413, false)).toBe('imports.tooLarge')
		expect(importProblem(undefined, 502, true)).toBe('imports.sourceFailed')
		expect(importProblem(undefined, 502, false)).toBe('imports.startFailed')
	})

	it('names quarters and knows when a job ended', () => {
		expect(quarterName({ name: 'x', year: 2026, quarter: 4 })).toBe('IV')
		expect([isFinished('processing'), isFinished('partial')]).toEqual([false, true])
	})
})

describe('uploads through the BFF', () => {
	it('only the import route receives files', () => {
		expect(isUploadPath('POST', '/admin/providers/ve_bcv/import')).toBe(true)
		expect(isUploadPath('PUT', '/admin/providers/ve_bcv/import')).toBe(false)
		expect(isUploadPath('POST', '/admin/providers/ve_bcv/history-files/import')).toBe(false)
	})

	it('rejects other bodies, unknown sizes and files over the cap', () => {
		const type = 'multipart/form-data; boundary=x'
		expect(uploadRejection(type, String(MAX_UPLOAD_BYTES))).toBeNull()
		expect(uploadRejection('application/json', '10')).toBe(415)
		expect(uploadRejection(undefined, '10')).toBe(415)
		expect(uploadRejection(type, undefined)).toBe(411)
		expect(uploadRejection(type, String(MAX_UPLOAD_BYTES + 1))).toBe(413)
	})
})
