import { spawnSync } from 'node:child_process'
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import process from 'node:process'

const version = process.env.RELEASE_VERSION?.trim()
if (!version) {
	console.error('RELEASE_VERSION is required')
	process.exit(1)
}

const tag = `collectium@${version}`
const existing = spawnSync('gh', ['release', 'view', tag], { stdio: 'ignore' })
if (existing.status === 0) {
	console.log(`GitHub release ${tag} already exists`)
	process.exit(0)
}

const extractChangelog = version => {
	const changelogPath = join(process.cwd(), 'packages/lib/CHANGELOG.md')
	if (!existsSync(changelogPath)) return `Release ${tag}.`

	const lines = readFileSync(changelogPath, 'utf8').split(/\r?\n/)
	const start = lines.findIndex(line => line.trim() === `## ${version}`)
	if (start === -1) return `Release ${tag}.`

	const rest = lines.slice(start + 1)
	const end = rest.findIndex(line => /^##\s/.test(line))
	const notes = (end === -1 ? rest : rest.slice(0, end)).join('\n').trim()
	return notes || `Release ${tag}.`
}

const tempDir = mkdtempSync(join(tmpdir(), 'collectium-release-'))
const notesPath = join(tempDir, 'notes.md')

try {
	writeFileSync(notesPath, extractChangelog(version))

	const target = process.env.RELEASE_TARGET?.trim()
	const args = ['release', 'create', tag, '--title', tag, '--notes-file', notesPath]
	if (target) args.push('--target', target)

	const result = spawnSync('gh', args, { stdio: 'inherit' })
	if (result.status !== 0) process.exit(result.status ?? 1)
} finally {
	rmSync(tempDir, { recursive: true, force: true })
}
