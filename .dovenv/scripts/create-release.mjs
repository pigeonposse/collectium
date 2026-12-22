import { spawnSync } from 'node:child_process'
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import process from 'node:process'

const version = process.env.RELEASE_VERSION?.trim()
if (!version) {
	console.error('RELEASE_VERSION is required')
	process.exit(1)
}

const tag = `collectium@${version}`
const extractSection = (file, version) => {
	if (!existsSync(file)) return
	const lines = readFileSync(file, 'utf8').split(/\r?\n/)
	const start = lines.findIndex(line => line.trim() === `## ${version}`)
	if (start === -1) return
	const rest = lines.slice(start + 1)
	const end = rest.findIndex(line => /^##\s/.test(line))
	const section = (end === -1 ? rest : rest.slice(0, end)).join('\n').trim()
	return section || undefined
}

const isDependencyOnly = section =>
	section.split('\n').every(line => {
		const trimmed = line.trim()
		return (
			!trimmed ||
			trimmed.startsWith('### ') ||
			trimmed.startsWith('- Updated dependencies') ||
			trimmed.startsWith('@collectium/') ||
			trimmed.startsWith('- @collectium/')
		)
	})

const extractChangelog = version => {
	const dirs = [
		...(existsSync('packages') ? readdirSync('packages').map(name => `packages/${name}`) : []),
		...(existsSync('packages/preset') ? readdirSync('packages/preset').map(name => `packages/preset/${name}`) : []),
	]
	const sections = []
	const seen = new Set()

	for (const dir of dirs) {
		const section = extractSection(join(dir, 'CHANGELOG.md'), version)
		if (!section || isDependencyOnly(section) || seen.has(section)) continue
		seen.add(section)
		sections.push(section)
	}

	if (sections.length) return sections.join('\n\n')

	for (const dir of dirs) {
		const section = extractSection(join(dir, 'CHANGELOG.md'), version)
		if (section) return section
	}
	return `Release ${tag}.`
}

const notes = extractChangelog(version)
if (process.env.RELEASE_DRY_RUN === 'true') {
	console.log(notes)
	process.exit(0)
}

const existing = spawnSync('gh', ['release', 'view', tag], { stdio: 'ignore' })
if (existing.status === 0) {
	console.log(`GitHub release ${tag} already exists`)
	process.exit(0)
}

const tempDir = mkdtempSync(join(tmpdir(), 'collectium-release-'))
const notesPath = join(tempDir, 'notes.md')

try {
	writeFileSync(notesPath, notes)

	const target = process.env.RELEASE_TARGET?.trim()
	const args = ['release', 'create', tag, '--title', tag, '--notes-file', notesPath]
	if (target) args.push('--target', target)

	const result = spawnSync('gh', args, { stdio: 'inherit' })
	if (result.status !== 0) process.exit(result.status ?? 1)
} finally {
	rmSync(tempDir, { recursive: true, force: true })
}
