import { asNumber, asString, asStringArray, normalizeDate, splitList, unique } from '../utils'

import type { IdeMarketplaceAdapter, IdeMarketplaceAdapterContext, IdeMarketplaceSeriesPoint } from '../types'

export const VSCODE_MARKETPLACE_API_URL = 'https://marketplace.visualstudio.com/_apis/public/gallery/extensionquery'

const API_VERSION = '7.2-preview.1'
const DETAIL_FLAGS = 951
const SERIES_FLAGS = 1

type VscodeStatistic = {
	statisticName?: string
	value?: number
}

type VscodeProperty = {
	key?: string
	value?: string
}

type VscodeFile = {
	assetType?: string
	source?: string
}

type VscodeVersion = {
	version?: string
	targetPlatform?: string
	lastUpdated?: string
	properties?: VscodeProperty[]
	files?: VscodeFile[]
}

type VscodePublisher = {
	publisherName?: string
	displayName?: string
	flags?: string
	isDomainVerified?: boolean
}

type VscodeExtension = {
	extensionName?: string
	displayName?: string
	shortDescription?: string
	lastUpdated?: string
	publishedDate?: string
	releaseDate?: string
	publisher?: VscodePublisher
	versions?: VscodeVersion[]
	categories?: string[]
	tags?: string[]
	statistics?: VscodeStatistic[]
}

type VscodeQueryResponse = {
	results?: Array<{
		extensions?: VscodeExtension[]
	}>
}

const buildQuery = (id: string, flags: number) => ({
	filters: [
		{
			criteria: [{ filterType: 7, value: id }],
			pageNumber: 1,
			pageSize: 1,
			sortBy: 0,
			sortOrder: 0,
		},
	],
	assetTypes: [],
	flags,
})

const query = async (id: string, flags: number, context: IdeMarketplaceAdapterContext): Promise<VscodeQueryResponse> =>
	await context.postJson<VscodeQueryResponse>(VSCODE_MARKETPLACE_API_URL, buildQuery(id, flags), {
		accept: `application/json;api-version=${API_VERSION}`,
	})

const timestamp = (value: unknown) => {
	const normalized = normalizeDate(value)
	return normalized ? new Date(normalized).getTime() : 0
}

const parseProperties = (version: VscodeVersion | undefined): Record<string, string> => {
	const output: Record<string, string> = {}
	for (const property of version?.properties ?? []) {
		const key = asString(property.key)
		if (!key) continue
		const value = property.value
		if (typeof value === 'string' && value.trim()) output[key] = value.trim()
	}
	return output
}

const getIcon = (version: VscodeVersion | undefined) => {
	const files = version?.files ?? []
	const exact =
		files.find(file => file.assetType === 'Microsoft.VisualStudio.Services.Icons.Default') ??
		files.find(file => file.assetType === 'Microsoft.VisualStudio.Services.Icons.Small')
	return asString(exact?.source)
}

const collectSeries = async (
	targetId: string,
	context: IdeMarketplaceAdapterContext,
): Promise<IdeMarketplaceSeriesPoint[] | undefined> => {
	if (!context.includeSeries) return
	try {
		const data = await query(targetId, SERIES_FLAGS, context)
		const extension = data.results?.[0]?.extensions?.[0]
		if (!extension) return
		const byVersion = new Map<string, string>()
		for (const item of extension.versions ?? []) {
			const version = asString(item.version)
			const date = normalizeDate(item.lastUpdated)
			if (!version || !date) continue
			const current = byVersion.get(version)
			if (!current || date > current) byVersion.set(version, date)
		}
		const points = Array.from(byVersion, ([version, date]) => ({ date, version }))
			.sort((a, b) => b.date.localeCompare(a.date))
			.slice(0, context.seriesLimit)
			.sort((a, b) => a.date.localeCompare(b.date))
		return points.length ? points : undefined
	} catch {
		return undefined
	}
}

/**
 * Collect VS Code Marketplace extension metadata through the public gallery
 * `extensionquery` endpoint.
 *
 * This endpoint is not an official, versioned public API: it is widely used
 * but may change. Requests use an identifiable User-Agent and should be cached.
 *
 * @param   {object} target  - Marketplace target (`publisher.extension`).
 * @param   {object} context - Shared request/caching context.
 * @returns {Promise<object>} Normalized extension payload.
 */
export const collectVscode: IdeMarketplaceAdapter = async (target, context) => {
	const data = await query(target.id, DETAIL_FLAGS, context)
	const extension = data.results?.[0]?.extensions?.[0]
	if (!extension) throw new Error(`VS Code Marketplace extension "${target.id}" not found`)
	const publisherName = asString(extension.publisher?.publisherName)
	const extensionName = asString(extension.extensionName)
	if (!publisherName || !extensionName) {
		throw new Error(`VS Code Marketplace extension "${target.id}" has incomplete publisher metadata`)
	}
	const name = asString(extension.displayName) ?? extensionName
	const slug = `${publisherName}.${extensionName}`
	const versions = extension.versions ?? []
	const latest = [...versions].sort((a, b) => timestamp(b.lastUpdated) - timestamp(a.lastUpdated))[0]
	const version = asString(latest?.version) ?? asString(versions[0]?.version)
	const properties = parseProperties(latest)
	const statistics = new Map<string, number>()
	for (const statistic of extension.statistics ?? []) {
		const key = asString(statistic.statisticName)?.toLowerCase()
		const value = asNumber(statistic.value)
		if (key && value !== undefined) statistics.set(key, value)
	}
	const installs = statistics.get('install')
	const downloads = statistics.get('downloadcount')
	const ratingsCount = statistics.get('ratingcount')
	const rating = ratingsCount === 0 ? undefined : statistics.get('averagerating')
	const engine = asString(properties['Microsoft.VisualStudio.Code.Engine'])
	const pricingModel = asString(properties['Microsoft.VisualStudio.Services.Content.Pricing'])
	const preReleaseRaw = properties['Microsoft.VisualStudio.Code.PreRelease']
	const preRelease = preReleaseRaw === undefined ? undefined : /^true$/i.test(preReleaseRaw)
	const publisherFlags = asString(extension.publisher?.flags) ?? ''
	const publisherVerified = Boolean(extension.publisher?.isDomainVerified) || /\bverified\b/i.test(publisherFlags)
	const latestPlatforms = version
		? versions
				.filter(item => asString(item.version) === version)
				.map(item => asString(item.targetPlatform))
				.filter((item): item is string => Boolean(item))
		: []
	const repository =
		asString(properties['Microsoft.VisualStudio.Services.Links.GitHub']) ??
		asString(properties['Microsoft.VisualStudio.Services.Links.Source'])
	const homepage =
		asString(properties['Microsoft.VisualStudio.Services.Links.Learn']) ??
		asString(properties['Microsoft.VisualStudio.Services.Links.Getstarted'])
	const series = await collectSeries(target.id, context)
	return {
		slug,
		name,
		url: `https://marketplace.visualstudio.com/items?itemName=${encodeURIComponent(slug)}`,
		sourceUrl: VSCODE_MARKETPLACE_API_URL,
		publisher: asString(extension.publisher?.displayName) ?? publisherName,
		publisherVerified,
		description: asString(extension.shortDescription),
		icon: getIcon(latest),
		categories: asStringArray(extension.categories),
		tags: asStringArray(extension.tags),
		rating,
		ratingsCount,
		version,
		updatedAt: normalizeDate(latest?.lastUpdated ?? extension.lastUpdated),
		releasedAt: normalizeDate(extension.publishedDate ?? extension.releaseDate),
		price: pricingModel && /^free$/i.test(pricingModel) ? 0 : undefined,
		pricingModel,
		repository,
		homepage,
		installs,
		downloads,
		downloadsKind: downloads !== undefined ? 'exact' : 'unavailable',
		trendingDaily: statistics.get('trendingdaily'),
		trendingWeekly: statistics.get('trendingweekly'),
		trendingMonthly: statistics.get('trendingmonthly'),
		dependencies: splitList(properties['Microsoft.VisualStudio.Code.ExtensionDependencies']),
		extensionPack: splitList(properties['Microsoft.VisualStudio.Code.ExtensionPack']),
		engines: engine ? { vscode: engine } : undefined,
		targetPlatforms: unique(latestPlatforms),
		extensionKind: splitList(properties['Microsoft.VisualStudio.Code.ExtensionKind']),
		preRelease,
		series,
		seriesKind: series ? 'release-history' : undefined,
	}
}
