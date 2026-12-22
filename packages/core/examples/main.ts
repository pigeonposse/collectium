import { Collectium } from '../src/main'

const collectium = new Collectium({
	preset: {
		demo: {
			options: { greeting: 'hello' },
			get: async () => ({ greeting: 'hello', timestamp: new Date().toISOString() }),
			schema: zod =>
				zod.object({
					greeting: zod.string(),
					timestamp: zod.string(),
				}),
		},
	},
	custom: {
		ping: {
			get: () => ({ pong: true }),
			schema: zod => zod.object({ pong: zod.boolean() }),
		},
	},
	config: {
		debug: false,
		skipError: true,
		skipWarn: true,
	},
})

console.dir(await collectium.get(), { depth: 6 })
