// Ignores case and accents.
export function normalizeText(text: string): string {
	return text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()
}

// An empty query matches everything.
export function matchesSearch(query: string, texts: string[]): boolean {
	const wanted = normalizeText(query.trim())
	return texts.some(text => normalizeText(text).includes(wanted))
}
