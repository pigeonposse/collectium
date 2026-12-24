import './polyfill'

import { getData } from '@clippium/preset-default'
import { formatter as setHelpFormatter } from '@clippium/preset-colored'
import { Checker } from '@collectium/check'
import { Collectium } from '@collectium/core'
import { Clippium, defineData, hideBin } from 'clippium'
import { writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import process, { cwd } from 'node:process'

import { getConfig } from './config'
import { BIN_NAME, HELP_URL, description, version } from './const'
import { errorOut, helpTheme, successOut, titleOut, url, versionOut } from './print'

import type { ClippiumData } from 'clippium'

type Opts = Collectium['opts']

const defaultFlags = getData({ grouped: 'Global flags:' }).flags

export const cliData = defineData({
	name: BIN_NAME,
	version,
	desc: description,
	flags: {
		config: {
			type: 'string',
			desc: 'Path to the Collectium configuration file',
			alias: ['c'],
			group: 'Global flags:',
		},
		...(defaultFlags as NonNullable<ClippiumData['flags']>),
	},
	commands: {
		run: {
			desc: 'Collect data and print it (optionally write JSON)',
			flags: {
				output: {
					type: 'string',
					desc: 'Write the result to a JSON path (used with run)',
					alias: ['o'],
				},
			},
			examples: [
				{
					value: '$0 --config ./collectium.config.ts',
					desc: 'Collect and print data',
				},
				{
					value: '$0 --config ./collectium.config.ts -o data',
					desc: 'Collect data and write data.json',
				},
			],
		},
		check: {
			desc: 'Validate local files for a preset ID',
			positionals: {
				id: {
					type: 'string',
					desc: 'Preset ID to validate (for example github)',
					required: true,
				},
			},
			flags: {
				cwd: {
					type: 'string',
					desc: 'Working directory used by check',
				},
			},
			examples: [
				{
					value: '$0 --config ./collectium.config.ts --cwd .',
					desc: 'Validate the current working directory',
				},
			],
		},
		config: {
			desc: 'Print the resolved configuration',
			examples: [
				{
					value: '$0 --config ./collectium.config.ts',
					desc: 'Print the resolved configuration object',
				},
			],
		},
	},
	examples: [
		{
			value: '$0 run --config ./collectium.config.ts',
			desc: 'Collect data from the configuration file',
		},
		{
			value: '$0 check github --config ./collectium.config.ts --cwd .',
			desc: 'Validate files against the github preset schemas',
		},
	],
	more: `Info: ${url(HELP_URL)}`,
})

/**
 * Create a configured Clippium CLI instance.
 *
 * Uses `@clippium/preset-default` for help/version flags,
 * `@clippium/preset-colored` for help theming and `@clippium/color` for output.
 *
 * @returns {Clippium<typeof cliData>} Configured Clippium instance.
 */
export const createCli = () => {
	const cli = new Clippium(cliData, {
		help: { formatter: setHelpFormatter(helpTheme) },
		error: {
			on: ({ error }) => console.error(errorOut(error.message)),
		},
	})

	cli.fn = async fnData => {
		if (fnData.flags.h || fnData.flags.help) {
			console.log(fnData.utils.getHelp())
			return
		}
		if (fnData.flags.v || fnData.flags.version) {
			console.log(versionOut())
			return
		}

		const { commands, flags, positionals } = cli.validate(fnData)

		if (!flags.config) {
			console.error(fnData.utils.getHelp())
			throw new Error('You need to add --config flag')
		}

		const config = (await getConfig(flags.config)) as Opts

		if (commands.check) {
			console.log(titleOut('checking'))

			const check = new Checker(config)
			await check.run(positionals.id as string, { cwd: flags.cwd })
		} else if (commands.config) {
			console.log(titleOut('Configuration'))
			console.dir(config, { depth: Infinity })
		} else if (commands.run) {
			console.log(titleOut('Data'))
			const collectium = new Collectium(config)
			const data = await collectium.get()

			console.dir(data, { depth: Infinity })

			if (flags.output) {
				const output = join(cwd(), flags.output.endsWith('.json') ? flags.output : flags.output + '.json')
				await writeFile(output, JSON.stringify(data, undefined, '\t'))
				console.log('\n', successOut('Response in: ' + output))
			}
		} else console.error(fnData.utils.getHelp())
	}

	return cli
}

/**
 * Run the Collectium CLI using the arguments from `process.argv`.
 *
 * @returns {Promise<void>} Resolves when the command finishes.
 */
export const run = async () => {
	const cli = createCli()
	await cli.run(hideBin(process.argv))
}
