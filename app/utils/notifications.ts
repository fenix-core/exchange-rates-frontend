import type { DeliveryResult } from '#shared/types/admin'

// Limits enforced by the API.
export const MAX_FILTER_ITEMS = 50
export const MAX_WEBHOOK_NAME = 100
export const MAX_WEBHOOK_URL = 2048

export const EVENT_TEXTS: Record<string, { label: string, description: string }> = {
	'rate.published': { label: 'Tasa publicada', description: 'Se obtuvo una tasa nueva, aunque todavía no esté vigente.' },
	'rate.effective': { label: 'Tasa vigente', description: 'Una tasa entró en vigencia.' },
	'provider.fetch_failed': { label: 'Fallo de proveedor', description: 'No se pudieron obtener las tasas de un proveedor.' },
}

const CHANNEL_LABELS: Record<string, string> = {
	webhook: 'Webhooks',
	sse: 'Eventos en vivo (SSE)',
	web_push: 'Notificaciones del navegador',
	push: 'Notificaciones móviles',
	telegram: 'Telegram',
	discord: 'Discord',
	slack: 'Slack',
	email: 'Correo electrónico',
}

export const DELIVERY_RESULT: Record<DeliveryResult, { label: string, color: 'success' | 'warning' | 'error' | 'neutral' }> = {
	pending: { label: 'Pendiente', color: 'neutral' },
	retrying: { label: 'Reintentando', color: 'warning' },
	success: { label: 'Entregado', color: 'success' },
	dead_letter: { label: 'Fallido', color: 'error' },
}

export function eventLabel(event: string): string {
	return EVENT_TEXTS[event]?.label ?? event
}

export function channelLabel(channel: string): string {
	return CHANNEL_LABELS[channel] ?? channel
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
