import type { DeliveryResult } from '#shared/types/admin'

// Limits enforced by the API.
export const MAX_FILTER_ITEMS = 50
export const MAX_WEBHOOK_NAME = 100
export const MAX_WEBHOOK_URL = 2048

// Message keys of each event.
export const EVENT_TEXTS: Record<string, { label: string, description: string }> = {
	'rate.published': { label: 'events.published', description: 'events.publishedText' },
	'rate.effective': { label: 'events.effective', description: 'events.effectiveText' },
	'provider.fetch_failed': { label: 'events.fetchFailed', description: 'events.fetchFailedText' },
}

export const CHANNEL_TEXTS: Record<string, string> = {
	webhook: 'channels.webhook',
	sse: 'channels.sse',
	web_push: 'channels.webPush',
	push: 'channels.push',
	email: 'channels.email',
}

export const CHANNEL_BRANDS: Record<string, string> = { telegram: 'Telegram', discord: 'Discord', slack: 'Slack' }

// `label` is a message key.
export const DELIVERY_RESULT: Record<DeliveryResult, { label: string, color: 'success' | 'warning' | 'error' | 'neutral' }> = {
	pending: { label: 'deliveries.pending', color: 'neutral' },
	retrying: { label: 'deliveries.retrying', color: 'warning' },
	success: { label: 'deliveries.success', color: 'success' },
	dead_letter: { label: 'deliveries.failed', color: 'error' },
}

// Codes separated by commas or spaces, without duplicates.
export function parseCodes(text: string): string[] {
	return [...new Set(text.split(/[\s,;]+/).filter(Boolean))]
}

// The API accepts only https targets without credentials in the URL.
export function isWebhookUrl(text: string): boolean {
	const value = text.trim()
	if (value.length > MAX_WEBHOOK_URL || !URL.canParse(value)) {
		return false
	}
	const { protocol, username, password } = new URL(value)
	return protocol === 'https:' && !username && !password
}

export function toggled(list: string[], item: string, on: boolean): string[] {
	return on ? [...new Set([...list, item])] : list.filter(entry => entry !== item)
}

// Events to send to the API, where an empty list means every event, including
// the ones added later. Selecting them all must keep that meaning.
export function eventsFilter(selected: string[]): string[] {
	return Object.keys(EVENT_TEXTS).every(event => selected.includes(event)) ? [] : selected
}

// Problem code of an API rejection, as forwarded by the BFF.
export function apiProblemCode(error: unknown): string | undefined {
	return (error as { data?: { data?: { problem?: string } } } | null)?.data?.data?.problem
}
