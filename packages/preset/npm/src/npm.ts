import { fetchWithRetry } from '@collectium/core'

import type {
	NpmAggregateGroup,
	NpmAuthor,
	NpmCollectorOptions,
	NpmData,
	NpmDateRange,
	NpmError,
	NpmErrorSource,
	NpmMaintainer,
	NpmPackageData,
	NpmPackageDownloads,
	NpmPackageMetadata,
	NpmPeriod,
	NpmPresetData,
	NpmRepository,
	NpmSeriesPoint,
} from './types'
import type { CollectiumConfig } from '@collectium/core'

export const NPM_REGISTRY_URL = 'https://registry.npmjs.org'
export const NPM_DOWNLOADS_URL = 'https://api.npmjs.org'

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/
const PERIOD_DAYS: Record<NpmPeriod, number> = {
	'last-day': 1,
	'last-week': 7,
	'last-month': 30,
}

export const encodePackageName = (name: string) =>
	name.startsWith('@') ? `@${encodeURIComponent(name.slice(1))}` : encodeURIComponent(name)

const parseDay = (day: string) => {
	if (!DATE_RE.test(day)) throw new Error(`Invalid date "${day}". Expected YYYY-MM-DD`)
	const date = new Date(`${day}T00:00:00.000Z`)
	if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== day)
		throw new Error(`Invalid date "${day}". Expected a real calendar day`)
	return date
}

const formatDay = (date: Date) => date.toISOString().slice(0, 10)

export const addDays = (day: string, amount: number) => {
	const date = parseDay(day)
	date.setUTCDate(date.getUTCDate() + amount)
	return formatDay(date)
}

const todayUTC = () => formatDay(new Date())

const validateRange = (range: NpmDateRange): NpmDateRange => {
	parseDay(range.start)
	parseDay(range.end)
	if (range.start > range.end) throw new Error(`Invalid date range: ${range.start} is after ${range.end}`)
	return range
}

const resolveSeriesRange = (range: NpmDateRange | undefined, period: NpmPeriod): NpmDateRange => {
	if (range) return validateRange(range)
	const end = todayUTC()
	return {
		start: addDays(end, -(PERIOD_DAYS[period] - 1)),
		end,
	}
}

const splitRange = (range: NpmDateRange, maxDays = 365) => {
	const valid = validateRange(range)
	const chunks: NpmDateRange[] = []
	let cursor = valid.start
	while (cursor <= valid.end) {
		const candidate = addDays(cursor, maxDays - 1)
		const end = candidate <= valid.end ? candidate : valid.end
		chunks.push({ start: cursor, end })
		if (end === valid.end) break
		cursor = addDays(end, 1)
	}
	return chunks
}

const asRecord = (value: unknown): Record<string, unknown> | undefined =>
	value && typeof value === 'object' && !Array.isArray(value) ? (value as Record<string, unknown>) : undefined

const asString = (value: unknown) => (typeof value === 'string' ? value : undefined)

const unique = (values: string[] | undefined) =>
	Array.from(new Set((values ?? []).map(value => value.trim()).filter(Boolean)))

const normalizeRepository = (value: unknown): NpmRepository | undefined => {
	if (typeof value === 'string') return { url: value }
	const record = asRecord(value)
	if (!record) return undefined
	const repository = {
		type: asString(record.type),
		url: asString(record.url),
		directory: asString(record.directory),
	}
	return repository.type || repository.url || repository.directory ? repository : undefined
}

const normalizeLicense = (value: unknown) => {
	if (typeof value === 'string') return value
	const record = asRecord(value)
	return asString(record?.type) ?? asString(record?.name)
}

const normalizeAuthor = (value: unknown): NpmAuthor | undefined => {
	if (typeof value === 'string') return value
	const record = asRecord(value)
	if (!record) return undefined
	const author = {
		name: asString(record.name),
		email: asString(record.email),
		url: asString(record.url),
	}
	return author.name || author.email || author.url ? author : undefined
}

const normalizeMaintainers = (value: unknown): NpmMaintainer[] | undefined => {
	if (!Array.isArray(value)) return undefined
	const maintainers: NpmMaintainer[] = []
	for (const item of value) {
		if (typeof item === 'string') {
			maintainers.push({ name: item })
			continue
		}
		const record = asRecord(item)
		if (!record) continue
		const maintainer = {
			name: asString(record.name),
			email: asString(record.email),
			username: asString(record.username),
		}
		if (maintainer.name || maintainer.email || maintainer.username) maintainers.push(maintainer)
	}
	return maintainers.length ? maintainers : undefined
}

const normalizeKeywords = (value: unknown) => {
	if (!Array.isArray(value)) return undefined
	const keywords = value.filter((keyword): keyword is string => typeof keyword === 'string')
	return keywords.length ? keywords : undefined
}

const normalizeDistTags = (value: unknown) => {
	const record = asRecord(value)
	if (!record) return undefined
	const tags: Record<string, string> = {}
	for (const [key, raw] of Object.entries(record)) {
		if (typeof raw === 'string') tags[key] = raw
	}
	return Object.keys(tags).length ? tags : undefined
}

const normalizeMetadata = (raw: unknown, requestedName: string, registryUrl: string): NpmPackageMetadata => {
	const root = asRecord(raw) ?? {}
	const distTags = normalizeDistTags(root['dist-tags'])
	const latest = distTags?.latest
	const versions = asRecord(root.versions)
	const latestMeta = latest && versions?.[latest] ? (asRecord(versions[latest]) ?? {}) : {}
	const time = asRecord(root.time) ?? {}

	const metadata: NpmPackageMetadata = {
		name: asString(root.name) ?? requestedName,
		version: latest,
		description: asString(root.description) ?? asString(latestMeta.description),
		license: normalizeLicense(latestMeta.license ?? root.license),
		homepage: asString(root.homepage) ?? asString(latestMeta.homepage),
		repository: normalizeRepository(latestMeta.repository ?? root.repository),
		keywords: normalizeKeywords(root.keywords ?? latestMeta.keywords),
		maintainers: normalizeMaintainers(root.maintainers ?? latestMeta.maintainers),
		author: normalizeAuthor(root.author ?? latestMeta.author),
		publishedAt: (latest ? asString(time[latest]) : undefined) ?? asString(time.modified),
		createdAt: asString(time.created),
		modifiedAt: asString(time.modified),
		versionsCount: versions ? Object.keys(versions).length : undefined,
		distTags,
		registryUrl,
	}

	const deprecated = latestMeta.deprecated ?? root.deprecated
	if (typeof deprecated === 'string' || typeof deprecated === 'boolean') metadata.deprecated = deprecated

	return metadata
}

const mapWithConcurrency = async <T, R>(items: T[], limit: number, fn: (item: T, index: number) => Promise<R>) => {
	const results: R[] = []
	let nextIndex = 0
	const workers = Array.from({ length: Math.min(Math.max(1, Math.floor(limit)), items.length) }, async () => {
		while (true) {
			const current = nextIndex++
			if (current >= items.length) return
			results[current] = await fn(items[current], current)
		}
	})
	await Promise.all(workers)
	return results
}

/**
 * Collector for NPM registry metadata, download statistics and package discovery.
 *
 * It uses the public npm registry and download APIs, respects `timeout`, `retries`,
 * `retryDelay`, `cacheTtl`, `skipError` and `skipWarn` from Collectium config, and
 * aggregates package downloads by user, scope and date.
 */
export class NpmCollector {
	#data: NpmPresetData
	#initialConfig: CollectiumConfig
	#config: CollectiumConfig
	#fetchImpl?: typeof fetch
	#cache = new Map<string, { expires: number; value: unknown }>()
	#errors: NpmError[] = []

	constructor(data: NpmPresetData, opts: NpmCollectorOptions = {}) {
		this.#data = data
		this.#initialConfig = opts.config ?? {}
		this.#config = { skipError: true, skipWarn: true, ...this.#initialConfig }
		this.#fetchImpl = opts.fetchImpl
	}

	/**
	 * Update runtime Collectium config (used by the preset callback).
	 *
	 * @param {CollectiumConfig} [config] - Runtime configuration.
	 */
	setConfig(config?: CollectiumConfig) {
		this.#config = { skipError: true, skipWarn: true, ...this.#initialConfig, ...config }
	}

	clearCache() {
		this.#cache.clear()
	}

	#reportError(source: NpmErrorSource, target: string | undefined, error: unknown) {
		const message = error instanceof Error ? error.message : String(error)
		if (this.#config.skipError === false) throw error instanceof Error ? error : new Error(message)
		if (!this.#config.skipWarn)
			console.warn(`[collectium/npm] ${source}${target ? ` (${target})` : ''}: ${message}`)
		this.#errors.push({ source, target, message })
	}

	async #fetchJson<T>(url: string): Promise<T> {
		const cacheTtl = this.#config.cacheTtl ?? 0
		if (cacheTtl > 0) {
			const cached = this.#cache.get(url)
			if (cached && cached.expires > Date.now()) return cached.value as T
		}
		const response = await fetchWithRetry(
			url,
			{ headers: { accept: 'application/json' } },
			{
				timeout: this.#config.timeout,
				retries: this.#config.retries,
				retryDelay: this.#config.retryDelay,
				fetchImpl: this.#fetchImpl,
			},
		)
		if (!response.ok) throw new Error(`NPM request failed with status ${response.status}: ${url}`)
		const value = (await response.json()) as T
		if (cacheTtl > 0) this.#cache.set(url, { expires: Date.now() + cacheTtl, value })
		return value
	}

	async #searchMaintainer(user: string, maxPages: number) {
		const names: string[] = []
		const size = 250
		let from = 0
		for (let page = 0; page < maxPages; page++) {
			const text = encodeURIComponent(`maintainer:${user}`)
			const json = await this.#fetchJson<{
				objects?: Array<{ package?: { name?: string } }>
				total?: number
			}>(`${NPM_REGISTRY_URL}/-/v1/search?text=${text}&size=${size}&from=${from}`)
			const objects = Array.isArray(json.objects) ? json.objects : []
			for (const object of objects) {
				const name = asString(object.package?.name)
				if (name) names.push(name)
			}
			if (objects.length < size) break
			from += objects.length
			if (typeof json.total === 'number' && from >= json.total) break
		}
		return unique(names)
	}

	async #fetchScope(scope: string) {
		const json = await this.#fetchJson<unknown>(`${NPM_REGISTRY_URL}/-/org/${encodeURIComponent(scope)}/package`)
		if (Array.isArray(json))
			return unique(
				json
					.map(item => asString(item) ?? asString(asRecord(item)?.name))
					.filter((name): name is string => Boolean(name)),
			)
		const record = asRecord(json)
		if (!record) throw new Error(`Invalid scope response for ${scope}`)
		if (Array.isArray(record.objects)) {
			return unique(
				record.objects
					.map(item => asString(asRecord(item)?.name) ?? asString(asRecord(asRecord(item)?.package)?.name))
					.filter((name): name is string => Boolean(name)),
			)
		}
		return unique(Object.keys(record))
	}

	async #fetchRange(name: string, range: NpmDateRange) {
		const chunks = splitRange(range)
		const points = new Map<string, number>()
		let total = 0
		for (const chunk of chunks) {
			const url = `${NPM_DOWNLOADS_URL}/downloads/range/${chunk.start}:${chunk.end}/${encodePackageName(name)}`
			const json = await this.#fetchJson<{
				downloads?: Array<{ day?: unknown; downloads?: unknown }>
			}>(url)
			if (!Array.isArray(json.downloads)) throw new Error(`Invalid downloads range response for ${name}`)
			for (const point of json.downloads) {
				const day = asString(point?.day)
				const downloads = typeof point?.downloads === 'number' ? point.downloads : Number(point?.downloads)
				if (!day || !Number.isFinite(downloads)) continue
				points.set(day, (points.get(day) ?? 0) + downloads)
				total += downloads
			}
		}
		const series: NpmSeriesPoint[] = [...points.entries()]
			.sort(([a], [b]) => a.localeCompare(b))
			.map(([day, downloads]) => ({ day, downloads }))
		return { series, total }
	}

	async #collectPackage(name: string, period: NpmPeriod, seriesRange?: NpmDateRange): Promise<NpmPackageData> {
		const result: NpmPackageData = { name }
		const downloads: NpmPackageDownloads = { period }
		const encoded = encodePackageName(name)
		const registryUrl = `${NPM_REGISTRY_URL}/${encoded}`

		try {
			const raw = await this.#fetchJson<unknown>(registryUrl)
			result.metadata = normalizeMetadata(raw, name, registryUrl)
		} catch (error) {
			this.#reportError('metadata', name, error)
		}

		try {
			const point = await this.#fetchJson<{ downloads?: unknown; start?: unknown; end?: unknown }>(
				`${NPM_DOWNLOADS_URL}/downloads/point/${period}/${encoded}`,
			)
			if (typeof point.downloads !== 'number') throw new Error(`Invalid downloads point response for ${name}`)
			downloads.periodDownloads = point.downloads
			downloads.periodStart = asString(point.start)
			downloads.periodEnd = asString(point.end)
		} catch (error) {
			this.#reportError('downloads', name, error)
		}

		if (seriesRange) {
			try {
				const { series, total } = await this.#fetchRange(name, seriesRange)
				downloads.series = series
				downloads.seriesDownloads = total
			} catch (error) {
				this.#reportError('series', name, error)
			}
		}

		if (this.#data.includeTotals) {
			try {
				const metadata = result.metadata
				const start =
					this.#data.totalRange?.start ??
					metadata?.publishedAt?.slice(0, 10) ??
					metadata?.createdAt?.slice(0, 10)
				if (!start)
					throw new Error(
						'Cannot calculate total downloads without totalRange.start or package publication date',
					)
				const end = this.#data.totalRange?.end ?? todayUTC()
				const range = validateRange({ start, end })
				const { total } = await this.#fetchRange(name, range)
				downloads.totalDownloads = total
				downloads.totalStart = range.start
				downloads.totalEnd = range.end
			} catch (error) {
				this.#reportError('total', name, error)
			}
		}

		result.downloads = downloads
		return result
	}

	/**
	 * Collect metadata, download statistics and aggregates for the configured targets.
	 *
	 * @returns {Promise<NpmData>} Normalized npm collection data.
	 */
	async get(): Promise<NpmData> {
		this.#errors = []
		const period = this.#data.period ?? 'last-month'
		if (!['last-day', 'last-week', 'last-month'].includes(period))
			throw new Error(`Invalid NPM period: ${String(period)}`)
		const seriesRange = this.#data.includeSeries ? resolveSeriesRange(this.#data.seriesRange, period) : undefined
		if (this.#data.totalRange?.start && this.#data.totalRange?.end)
			validateRange({ start: this.#data.totalRange.start, end: this.#data.totalRange.end })
		const maxPages = Math.max(1, Math.floor(this.#data.maxSearchPages ?? 4))
		const concurrency = Math.max(1, Math.floor(this.#data.concurrency ?? 4))

		const explicitPackages = unique(this.#data.packages)
		const users: Record<string, string[]> = {}
		for (const user of unique(this.#data.users)) {
			try {
				users[user] = await this.#searchMaintainer(user, maxPages)
			} catch (error) {
				this.#reportError('search', user, error)
				users[user] = []
			}
		}

		const scopes: Record<string, string[]> = {}
		for (const rawScope of unique(this.#data.scopes)) {
			const scope = rawScope.replace(/^@/, '')
			try {
				scopes[scope] = await this.#fetchScope(scope)
			} catch (error) {
				this.#reportError('scope', scope, error)
				scopes[scope] = []
			}
		}

		const names = unique([...explicitPackages, ...Object.values(users).flat(), ...Object.values(scopes).flat()])

		const entries = await mapWithConcurrency(
			names,
			concurrency,
			async name => [name, await this.#collectPackage(name, period, seriesRange)] as const,
		)
		const packages = Object.fromEntries(entries) as Record<string, NpmPackageData>

		const downloadsFor = (name: string) => packages[name]?.downloads?.periodDownloads ?? 0
		const ranking = Object.keys(packages)
			.map(name => ({ name, downloads: downloadsFor(name) }))
			.sort((a, b) => b.downloads - a.downloads || a.name.localeCompare(b.name))
		const totalDownloads = ranking.reduce((total, item) => total + item.downloads, 0)

		const toAggregateGroup = (packageNames: string[]): NpmAggregateGroup => ({
			packages: packageNames,
			downloads: packageNames.reduce((total, name) => total + downloadsFor(name), 0),
		})
		const userAggregates = Object.fromEntries(
			Object.entries(users).map(([user, packageNames]) => [user, toAggregateGroup(packageNames)]),
		)
		const scopeAggregates = Object.fromEntries(
			Object.entries(scopes).map(([scope, packageNames]) => [scope, toAggregateGroup(packageNames)]),
		)

		const seriesMap = new Map<string, number>()
		if (this.#data.includeSeries) {
			for (const pkg of Object.values(packages)) {
				for (const point of pkg.downloads?.series ?? []) {
					seriesMap.set(point.day, (seriesMap.get(point.day) ?? 0) + point.downloads)
				}
			}
		}
		const aggregateSeries = this.#data.includeSeries
			? [...seriesMap.entries()]
					.sort(([a], [b]) => a.localeCompare(b))
					.map(([day, downloads]) => ({ day, downloads }))
			: undefined

		return {
			packages,
			aggregates: {
				totalPackages: Object.keys(packages).length,
				totalDownloads,
				ranking,
				...(aggregateSeries ? { series: aggregateSeries } : {}),
				users: userAggregates,
				scopes: scopeAggregates,
			},
			errors: [...this.#errors],
		}
	}
}
