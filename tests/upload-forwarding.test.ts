import type { AddressInfo } from 'node:net'
import { createServer } from 'node:http'
import { createRequire } from 'node:module'
import type { H3Event } from 'h3'
import { afterEach, expect, it, vi } from 'vitest'
import { callApi } from '../server/utils/api'

// The client behind Nitro's `$fetch`; it comes with Nuxt.
const nuxt = createRequire(createRequire(import.meta.url).resolve('nuxt/package.json'))
const { ofetch } = await import(nuxt.resolve('ofetch')) as { ofetch: unknown }

afterEach(() => vi.unstubAllGlobals())

it('an uploaded file reaches the API byte by byte, with its boundary', async () => {
	const received = { type: '', body: Buffer.alloc(0) }
	const server = createServer(async (request, response) => {
		received.type = request.headers['content-type'] ?? ''
		received.body = Buffer.concat(await Array.fromAsync(request))
		response.setHeader('content-type', 'application/json').end('{"data":{"import_id":1}}')
	}).listen(0, '127.0.0.1')
	await new Promise(resolve => server.once('listening', resolve))
	vi.stubGlobal('$fetch', ofetch)
	vi.stubGlobal('getHeader', () => undefined)
	vi.stubGlobal('useRuntimeConfig', () => ({ apiBaseUrl: `http://127.0.0.1:${(server.address() as AddressInfo).port}` }))

	try {
		// Not valid UTF-8: it would change if it ever became text.
		const body = Uint8Array.from({ length: 4096 }, (_, index) => index % 256)
		const contentType = 'multipart/form-data; boundary=abc'
		await callApi({} as H3Event, '/admin/providers/ve_bcv/import', { method: 'POST', body, contentType })
		expect(received.type).toBe(contentType)
		expect(received.body.equals(Buffer.from(body))).toBe(true)
	}
	finally {
		server.close()
	}
})
