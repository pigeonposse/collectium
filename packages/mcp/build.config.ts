import { defineBuildConfig } from 'unbuild'

export default defineBuildConfig([
	{
		entries: ['./src/main', './src/bin'],
		sourcemap: false,
		declaration: true,
		failOnWarn: true,
		externals: ['node:sqlite'],
		rollup: {
			esbuild: {
				minify: true,
				target: 'node20',
			},
			output: { exports: 'named' },
		},
	},
])
