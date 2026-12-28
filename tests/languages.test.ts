import { readdirSync, readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { parse } from 'vue/compiler-sfc'

function flatten(node: object, prefix = ''): Record<string, string> {
	return Object.fromEntries(Object.entries(node).flatMap(([key, value]) => (
		typeof value === 'string' ? [[prefix + key, value]] : Object.entries(flatten(value, `${prefix}${key}.`)))))
}

// Contents of each file of a language, by file name.
function localeFiles(code: string): Record<string, Record<string, object>> {
	const folder = `i18n/locales/${code}`
	return Object.fromEntries(readdirSync(folder).sort().map(file => [file, JSON.parse(readFileSync(`${folder}/${file}`, 'utf8'))]))
}
const spanishFiles = localeFiles('es')
const englishFiles = localeFiles('en')
const spanish = flatten(Object.assign({}, ...Object.values(spanishFiles)))
const english = flatten(Object.assign({}, ...Object.values(englishFiles)))
const placeholders = (text: string) => [...new Set(text.match(/\{\w+\}/g))].sort()

const sources = readdirSync('app', { recursive: true, encoding: 'utf8' })
	.filter(path => /\.(?:vue|ts)$/.test(path))
	.map(path => ({ path, text: readFileSync(`app/${path}`, 'utf8') }))

const TEXT_ATTRIBUTES = ['label', 'null-label', 'title', 'description', 'help', 'placeholder', 'aria-label', 'alt']
// The same in every language.
const NAMES = ['Tasas de Cambio', 'Fenix Core', 'https://', 'USD', 'HTTP']

interface TemplateNode {
	type: number
	tag?: string
	content?: unknown
	children?: TemplateNode[]
	props?: { type: number, name: string, value?: { content: string } }[]
}

// Texts written in a template instead of coming from the messages.
function writtenTexts(node: TemplateNode): string[] {
	if (node.tag === 'code') {
		return []
	}
	const own = node.type === 2 ? [String(node.content)] : []
	const attributes = (node.props ?? [])
		.filter(({ type, name }) => type === 6 && TEXT_ATTRIBUTES.includes(name))
		.map(({ value }) => value?.content ?? '')
	return [...own, ...attributes, ...(node.children ?? []).flatMap(writtenTexts)]
}

describe('messages', () => {
	it('both languages have the same files, and no group is in two of them', () => {
		const groupsByFile = (files: typeof spanishFiles) => Object.entries(files).map(([file, groups]) => [file, Object.keys(groups)])
		expect(groupsByFile(englishFiles)).toEqual(groupsByFile(spanishFiles))
		const groups = Object.values(spanishFiles).flatMap(file => Object.keys(file))
		expect(groups).toEqual([...new Set(groups)])
	})

	it('both languages have the same texts, with the same data in them', () => {
		expect(Object.keys(english)).toEqual(Object.keys(spanish))
		for (const [key, text] of Object.entries(spanish)) {
			expect(english[key], key).not.toBe('')
			expect(placeholders(english[key]!), key).toEqual(placeholders(text))
		}
	})

	it('every text used exists, and none is left over', () => {
		const code = sources.map(({ text }) => text).join('\n')
		const quoted = new Set([...code.matchAll(/['"]([a-z]+(?:\.[a-zA-Z]+)+)['"]/gi)].map(match => match[1]!))
		const groups = new Set(Object.keys(spanish).map(key => key.split('.')[0]!))
		expect([...quoted].filter(key => groups.has(key.split('.')[0]!) && !(key in spanish))).toEqual([])
		expect(Object.keys(spanish).filter(key => !quoted.has(key))).toEqual([])
	})

	it('no text is written in the templates', () => {
		const written = sources.filter(({ path }) => path.endsWith('.vue')).flatMap(({ path, text }) => {
			const ast = parse(text).descriptor.template?.ast as TemplateNode | undefined
			return (ast ? writtenTexts(ast) : [])
				.filter(found => /\p{L}/u.test(NAMES.reduce((rest, name) => rest.replaceAll(name, ''), found)))
				.map(found => `${path}: ${found.trim()}`)
		})
		expect(written).toEqual([])
	})

	it('no Spanish is left in the code', () => {
		const left = sources.flatMap(({ path, text }) => (text.match(/[^\n]*[áéíóúñ¿¡][^\n]*/gi) ?? [])
			.filter(line => !line.includes('name: \'Español\''))
			.map(line => `${path}: ${line.trim()}`))
		expect(left).toEqual([])
	})
})
