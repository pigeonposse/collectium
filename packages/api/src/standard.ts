import { createAppFn } from './core'

/**
 * Creates an application that retrieves and validates data.
 *
 * Exposes `GET /all`, one `GET /preset/:id` per configured preset and
 * `GET /custom`.
 *
 * @param   {object} data - The data collection object.
 * @returns {object}      The application with methods to access stored data.
 * @example
 * import createApp from '@collectium/api/standard'
 * const app = createApp({ collectium });
 */
export const createApp = createAppFn(data => ({
	all: {
		data: async () => await data.collectium.get(),
		validate: undefined,
	},
	custom: {
		data: async () => await data.collectium.custom.get(),
		validate: () => Boolean(data.collectium.custom),
	},
	preset: Object.fromEntries(
		Object.keys(data.collectium.presets).map(id => [
			id,
			{
				data: async () => await data.collectium.collectPreset(id),
				validate: () => Boolean(data.collectium.presets[id]),
			},
		]),
	),
}))

export default createApp
