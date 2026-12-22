/**
 * Vite config.
 *
 * @description Vite config for the Collectium API package.
 * @see https://vite.dev/guide
 */

import devServer from '@hono/vite-dev-server'
import { defineConfig } from 'vite'
import dts from 'vite-plugin-dts'

const target = 'node20'
export const port = 1312

export default defineConfig(({ command }) => {
	const isDev = command === 'serve'

	return {
		oxc: { target },
		server: {
			host: '0.0.0.0',
			port,
			// Pre-transform the example entry when the dev server starts.
			warmup: { ssrFiles: ['examples/app.ts'] },
		},
		preview: { port },
		build: {
			ssr: true,
			target,
			rolldownOptions: { output: { exports: 'named' } },
			lib: {
				entry: ['src/main', 'src/local', 'src/sqlite', 'src/standard'],
				formats: ['es', 'cjs'],
			},
		},
		// Declaration generation is only needed for builds, not for dev serving.
		plugins: [
			...(isDev ? [devServer({ entry: 'examples/app' })] : []),
			...(isDev ? [] : [dts({ rollupTypes: true })]),
		],
	}
})
