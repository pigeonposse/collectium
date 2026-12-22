import { existsSync } from 'node:fs'
import { resolve } from 'node:path'
import process from 'node:process'
import { toJSONSchema } from 'zod'

import type { ZodAnyType } from '@collectium/core'
import type { ToolConfigOverrides } from './types'

const SENSITIVE_KEY = /token|secret|password|api[_-]?key|authorization/i

/**
 * Recursively convert a value to a JSON-safe structure while masking sensitive keys and functions.
 *
 * @param   {unknown} value - Value to sanitize.
 * @param   {WeakSet} seen  - Cycle detector.
 * @returns {unknown}       JSON-safe sanitized value.
 */
export const sanitizeValue = (value: unknown, seen = new WeakSet<object>()): unknown => {
	if (value === null) return null
	if (typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean') return value
	if (typeof value === 'bigint') return value.toString()
	if (typeof value === 'function') return '[Function]'
	if (typeof value === 'undefined' || typeof value === 'symbol') return undefined
	if (value instanceof Date) return value.toISOString()
	if (Array.isArray(value)) return value.map(item => sanitizeValue(item, seen))
	if (typeof value === 'object') {
		if (seen.has(value)) return '[Circular]'
		seen.add(value)
		const output: Record<string, unknown> = {}
		for (const [key, entry] of Object.entries(value as Record<string, unknown>)) {
			if (SENSITIVE_KEY.test(key)) {
				output[key] = entry === undefined || entry === null ? entry : '***'
				continue
			}
			const sanitized = sanitizeValue(entry, seen)
			if (sanitized !== undefined) output[key] = sanitized
		}
		seen.delete(value)
		return output
	}
	return String(value)
}

export const isRecord = (value: unknown): value is Record<string, unknown> =>
	Boolean(value) && typeof value === 'object' && !Array.isArray(value)

export const toJsonSchemaSafe = (schema: ZodAnyType, io: 'input' | 'output' = 'output'): unknown => {
	try {
		return toJSONSchema(schema, { io, unrepresentable: 'any' })
	} catch (error) {
		const message = error instanceof Error ? error.message : String(error)
		return { error: message }
	}
}

export const resolvePathList = (value: string | string[] | undefined): string[] => {
	if (!value) return []
	const values = Array.isArray(value) ? value : [value]
	return values.filter(Boolean).map(item => resolve(item))
}

export const existingPaths = (value: string | string[] | undefined): string[] =>
	resolvePathList(value).filter(path => existsSync(path))

export const isPathInside = (root: string, target: string): boolean => {
	const resolvedRoot = resolve(root)
	const resolvedTarget = resolve(target)
	if (resolvedRoot === resolvedTarget) return true
	return resolvedTarget.startsWith(`${resolvedRoot}${process.platform === 'win32' ? '\\' : '/'}`)
}

export const parseConfigOverrides = (overrides?: ToolConfigOverrides): Record<string, unknown> => {
	if (!overrides) return {}
	const output: Record<string, unknown> = {}
	for (const key of ['timeout', 'retries', 'retryDelay', 'cacheTtl', 'skipError', 'skipWarn'] as const) {
		if (overrides[key] !== undefined) output[key] = overrides[key]
	}
	return output
}
