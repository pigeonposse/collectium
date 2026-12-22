import { defineBuildConfig } from 'unbuild'

export default defineBuildConfig([
	{
		sourcemap: false,
		declaration: true,
		failOnWarn: true,
		rollup: {
			esbuild: {
				minify: true,
				target: 'node20',
			},
			output: { exports: 'named' },
		},
		externals: ['zod', '@backan/builder', '@collectium/api', '@collectium/core'],
	},
])
