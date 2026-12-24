import { mkdtemp, readdir, readFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import process from 'node:process'
import { spawnSync } from 'node:child_process'

const ROOT = resolve(import.meta.dirname, '../..')
const PACKAGE_DIRS = [
	'packages/core',
	'packages/check',
	'packages/cli',
	'packages/preset/github',
	'packages/preset/gitea',
	'packages/preset/npm',
	'packages/preset/dockerhub',
	'packages/preset/packagist',
	'packages/preset/pypi',
	'packages/preset/crates',
	'packages/preset/wordpress',
	'packages/preset/browser-stores',
	'packages/preset/ide-marketplaces',
	'packages/api',
	'packages/builder',
	'packages/lib',
	'packages/mcp',
]

const run = (command, args, opts = {}) => {
	const result = spawnSync(command, args, { stdio: 'inherit', cwd: ROOT, ...opts })
	if (result.status !== 0) throw new Error(`${command} ${args.join(' ')} failed with exit code ${result.status}`)
	return result
}

const isPublished = (name, version) => {
	const result = spawnSync('npm', ['view', `${name}@${version}`, 'version'], {
		cwd: ROOT,
		encoding: 'utf8',
		stdio: ['ignore', 'pipe', 'pipe'],
	})
	return result.status === 0 && result.stdout.trim() === version
}

const packsDir = await mkdtemp(join(tmpdir(), 'collectium-packs-'))
try {
	const tarballs = []
	for (const dir of PACKAGE_DIRS) {
		const pkg = JSON.parse(await readFile(join(ROOT, dir, 'package.json'), 'utf8'))
		if (isPublished(pkg.name, pkg.version)) {
			console.log(`Already published: ${pkg.name}@${pkg.version}`)
			continue
		}
		console.log(`Packing ${pkg.name}@${pkg.version}`)
		run('pnpm', ['--dir', dir, 'pack', '--pack-destination', packsDir])
		tarballs.push({ dir, name: pkg.name, version: pkg.version })
	}

	if (!tarballs.length) {
		console.log('All package versions are already published.')
		process.exit(0)
	}

	for (const pkg of tarballs) {
		const files = await readdir(packsDir)
		const match = files.find(
			file => file.endsWith(`-${pkg.version}.tgz`) && file.includes(pkg.name.split('/').pop() ?? pkg.name),
		)
		if (!match) throw new Error(`Tarball not found for ${pkg.name}@${pkg.version}`)
		console.log(`Publishing ${pkg.name}@${pkg.version}`)
		run('npm', ['publish', join(packsDir, match), '--access', 'public', '--tag', 'latest'], {
			env: { ...process.env },
		})
	}
} finally {
	await rm(packsDir, { recursive: true, force: true })
}
