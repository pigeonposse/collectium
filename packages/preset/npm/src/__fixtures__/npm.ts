export const metadataFixture = {
	name: 'collectium',
	description: 'Collect information from GitHub and other URLs',
	homepage: 'https://collectium.pigeonposse.com/',
	keywords: ['collectium', 'github', 'npm'],
	license: 'GPL-3.0',
	author: { name: 'Angelo', email: 'angelo@pigeonposse.com' },
	maintainers: [{ name: 'Angelo', email: 'angelo@pigeonposse.com', username: 'angelespejo' }],
	repository: {
		type: 'git',
		url: 'git+https://github.com/pigeonposse/collectium.git',
		directory: 'packages/lib',
	},
	'dist-tags': { latest: '0.3.11', next: '0.4.0-beta.0' },
	time: {
		created: '2022-01-01T00:00:00.000Z',
		modified: '2026-12-21T02:00:00.000Z',
		'0.3.11': '2026-12-21T01:55:00.000Z',
	},
	versions: {
		'0.3.10': { name: 'collectium', version: '0.3.10' },
		'0.3.11': {
			name: 'collectium',
			version: '0.3.11',
			description: 'Latest description',
			license: 'GPL-3.0',
			homepage: 'https://collectium.pigeonposse.com/',
			repository: {
				type: 'git',
				url: 'git+https://github.com/pigeonposse/collectium.git',
				directory: 'packages/lib',
			},
			deprecated: 'Use @collectium/core instead',
		},
	},
}

export const scopedMetadataFixture = {
	name: '@collectium/core',
	description: 'Core package',
	'dist-tags': { latest: '0.3.11' },
	time: {
		created: '2022-02-01T00:00:00.000Z',
		modified: '2026-12-21T02:00:00.000Z',
		'0.3.11': '2026-12-21T01:55:00.000Z',
	},
	versions: { '0.3.11': { name: '@collectium/core', version: '0.3.11' } },
}

export const pointFixture = (downloads: number, start = '2026-12-15', end = '2026-12-21') => ({
	downloads,
	start,
	end,
	package: 'collectium',
})

export const rangeFixture = (start: string, points: Array<[string, number]>) => ({
	start,
	end: points.at(-1)?.[0] ?? start,
	package: 'collectium',
	downloads: points.map(([day, downloads]) => ({ day, downloads })),
})

export const searchFixture = (names: string[], total = names.length) => ({
	objects: names.map(name => ({ package: { name } })),
	total,
})

export const scopeFixture = (names: string[]) => Object.fromEntries(names.map(name => [name, 'write']))
