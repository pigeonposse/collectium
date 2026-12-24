import color from '@clippium/color'

import { version } from './const'

import type { Config as ColoredConfig } from '@clippium/preset-colored'

export const dim = (v: string) => color.dim(v)
export const bold = (v: string) => color.bold(v)
export const italic = (v: string) => color.italic(v)
export const cyan = (v: string) => color.cyan(v)
export const green = (v: string) => color.green(v)
export const url = (v: string) => color.magenta.italic.underline(v)

export const helpTheme = {
	title: color.cyan.inverse.bold,
	bin: color.cyan,
	version: color.cyan.dim.italic,
	name: color.bold,
	positionals: color.green.dim,
	commands: color.green,
	flags: color.yellow,
	desc: color.white.dim,
	examples: color.cyan,
	sectionTitle: color.white.bold.underline,
	sectionDesc: color.white.dim,
	sectionsProps: color.white.dim.italic,
} satisfies ColoredConfig

export const successOut = (v: string) => color.green(`${bold('✔️')} ${dim(v)}`)
export const errorOut = (v: string) => color.red(`${bold('ｘ')} ${dim(v)}`)
export const titleOut = (v: string) => `${bold('ℹ')} ${color.bold.inverse(` ${v} `)}\n`
export const versionOut = () => `${bold('Version')} ${dim(version)}`
