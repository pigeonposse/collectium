import { readFile, readdir, stat } from 'node:fs/promises'
import { dirname, join, relative, resolve } from 'node:path'
import process from 'node:process'

const ROOT = resolve(import.meta.dirname, '../..')
const DOCS = join(ROOT, 'docs')
const PUBLIC = join(DOCS, 'public')

const walk = async dir => {
	const entries = await readdir(dir, { withFileTypes: true })
	const files = []
	for (const entry of entries) {
		const full = join(dir, entry.name)
		if (entry.isDirectory()) {
			if (entry.name === '.vitepress') continue
			files.push(...(await walk(full)))
		} else if (entry.isFile() && entry.name.endsWith('.md')) files.push(full)
	}
	return files
}

const existsFile = async path => {
	try {
		return (await stat(path)).isFile()
	} catch {
		return false
	}
}

const resolveDocTarget = async (rawTarget, file) => {
	const target = rawTarget.trim().replace(/^<|>$/g, '')
	if (!target || target.startsWith('#') || target.startsWith('mailto:') || target.startsWith('tel:')) return true
	if (/^(https?:)?\/\//.test(target) || target.includes('{{')) return true

	const clean = target.split('#')[0].split('?')[0]
	if (!clean) return true

	if (clean.startsWith('/')) {
		if (clean.startsWith('/guide')) {
			const rel = clean.replace(/^\//, '')
			const base = join(DOCS, rel)
			return (
				(await existsFile(base)) ||
				(await existsFile(`${base}.md`)) ||
				(await existsFile(join(base, 'index.md')))
			)
		}
		return (
			(await existsFile(join(PUBLIC, clean.replace(/^\//, '')))) ||
			(await existsFile(join(DOCS, clean.replace(/^\//, ''))))
		)
	}

	const base = resolve(dirname(file), clean)
	if (await existsFile(base)) return true
	if (await existsFile(`${base}.md`)) return true
	if (await existsFile(join(base, 'index.md'))) return true
	// Generated asset paths referenced from package docs (e.g. /banner.png handled above).
	return false
}

const collectLinks = content => {
	const links = []
	let inFence = false
	for (const line of content.split('\n')) {
		if (/^\s*(```|~~~)/.test(line)) {
			inFence = !inFence
			continue
		}
		if (inFence) continue
		for (const match of line.matchAll(/!?\[[^\]]*\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g)) {
			links.push(match[1])
		}
	}
	return links
}

const files = await walk(DOCS)
const extra = [join(ROOT, 'README.md')]
for (const file of extra) if (await existsFile(file)) files.push(file)

let checked = 0
const broken = []
for (const file of files) {
	const content = await readFile(file, 'utf8')
	for (const link of collectLinks(content)) {
		checked++
		if (!(await resolveDocTarget(link, file))) {
			broken.push(`${relative(ROOT, file)} -> ${link}`)
		}
	}
}

if (broken.length) {
	console.error(`Broken documentation links (${broken.length}):\n${broken.map(l => ` - ${l}`).join('\n')}`)
	process.exit(1)
}

if (!checked) {
	console.error('No documentation links were found to check.')
	process.exit(1)
}

console.log(`Checked ${checked} documentation links across ${files.length} files: all valid.`)
