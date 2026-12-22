import { DatabaseSync } from 'node:sqlite'

import { createAppFn } from './core'

/**
 * Creates an application that synchronizes data with a SQLite database.
 *
 * @param   {object} [data]                      - The configuration object.
 * @param   {object} [data.opts]                 - The options for the application.
 * @param   {string} [data.opts.path=':memory:'] - Path to the SQLite database file.
 * @param   {number} [data.opts.loop=600000]     - Time interval in milliseconds for saving data.
 * @returns {object}                             The application with methods to access stored data.
 * @throws {Error} If the database path is not provided.
 */
export const createApp = createAppFn<
	| {
			/**
			 * SQLITE file path
			 *
			 * @default ':memory:'
			 */
			path?: string
			/**
			 * Save interval in milliseconds
			 *
			 * @default 600000 // 10 min
			 */
			loop?: number
	  }
	| undefined
>(data => {
	const path = data.opts?.path || ':memory:'
	const loop = data.opts?.loop || 600000

	if (!path) throw new Error('Database path is required')

	const db = new DatabaseSync(path)

	db.exec(`
    CREATE TABLE IF NOT EXISTS app_data (
      key TEXT PRIMARY KEY,
      value TEXT
    );
  `)

	const loadData = async () => {
		try {
			const content = JSON.stringify(await data.collectium.get())
			const insert = db.prepare('INSERT OR REPLACE INTO app_data (key, value) VALUES (?, ?)')

			db.exec('BEGIN TRANSACTION')
			insert.run('all_data', content)
			db.exec('COMMIT')

			console.log(`Data successfully added to ${path}`)
		} catch (error) {
			db.exec('ROLLBACK')
			console.error('Error saving data:', error)
		}
	}
	loadData()
	setInterval(loadData, loop)

	const read = () => {
		const row = db.prepare('SELECT value FROM app_data WHERE key = ?').get('all_data') as
			{ value?: string } | undefined
		if (!row?.value) throw new Error('No data found')
		return JSON.parse(row.value) as Record<string, unknown>
	}

	return {
		all: {
			data: async () => read(),
			validate: undefined,
		},
		custom: {
			data: async () => {
				const parsed = read()
				if (!parsed.custom) throw new Error('Custom data not found')
				return parsed.custom
			},
			validate: () => Boolean(data.collectium.custom),
		},
		preset: Object.fromEntries(
			Object.keys(data.collectium.presets).map(id => [
				id,
				{
					data: async () => {
						const parsed = read()
						const preset = (parsed.preset as Record<string, unknown> | undefined)?.[id]
						if (!preset) throw new Error(`Preset "${id}" data not found`)
						return preset
					},
					validate: () => Boolean(data.collectium.presets[id]),
				},
			]),
		),
	}
})

export default createApp
