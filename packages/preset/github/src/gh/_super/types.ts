import type { Response, ResponseVoid, SchemaFn } from '@collectium/core'
import type { RepoMeta, RepoRes } from '../repo/main'

type Content = string | object | undefined
type Input = string | string[]

export type GitHubRepoSource = 'auto' | 'authenticated' | 'user' | 'org'
export type GitHubVisibility = 'public' | 'all'
export type GitHubBranchMode = 'fixed' | 'repository'

export type GitHubOpts = {
	/**
	 * User ID or Organization ID of GitHub
	 */
	user: string
	/**
	 * GitHub token for authenticated requests
	 */
	token?: string
	/**
	 * @default 'user'
	 */
	userType?: 'user' | 'org'
	/**
	 * Default branch used when `branchMode` is `fixed`.
	 *
	 * @default 'main'
	 */
	branch?: string
	/**
	 * Use a fixed branch (`branch`) or each repository's `default_branch`.
	 *
	 * @default 'fixed'
	 */
	branchMode?: GitHubBranchMode
	/**
	 * Repository listing endpoint.
	 * - `auto`: authenticated endpoint with token, public user endpoint without token.
	 * - `authenticated`: `GET /user/repos`.
	 * - `user`: `GET /users/{user}/repos`.
	 * - `org`: `GET /orgs/{org}/repos`.
	 *
	 * @default 'auto'
	 */
	repoSource?: GitHubRepoSource
	/**
	 * Visibility filter. `public` uses the public endpoint parameter and also filters defensively.
	 *
	 * @default 'all'
	 */
	visibility?: GitHubVisibility
	/**
	 * Include forked repositories.
	 *
	 * @default true
	 */
	includeForks?: boolean
	/**
	 * Include archived repositories.
	 *
	 * @default true
	 */
	includeArchived?: boolean
	/**
	 * Include disabled repositories.
	 *
	 * @default true
	 */
	includeDisabled?: boolean
	/**
	 * Exclude repositories by `owner/name`.
	 */
	excludeRepos?: string[]
	/**
	 * Only include repositories where this login appears in contributors.
	 */
	contributor?: string
	/**
	 * List the IDs/patterns of repositories to get.
	 *
	 * @default ['*']
	 * @example ['!.github']
	 * @example ['wordpress-*']
	 */
	repos?: string[]
	/**
	 * List release repositories.
	 * - `true`: active
	 * - `false`: disabled
	 * - `'no-assets'`: omit release assets
	 *
	 * @default false
	 */
	releases?: boolean | 'no-assets'
	/**
	 * Maximum number of pages (100 repositories per page) fetched from GitHub.
	 *
	 * @default 10
	 */
	maxPages?: number
	/**
	 * Maximum number of repositories processed in parallel.
	 * Use `1` to serialize all requests per repository and avoid secondary rate limits.
	 *
	 * @default 4
	 */
	concurrency?: number
	/**
	 * Get repository content data.
	 *
	 * @default { package: 'package.json' }
	 */
	content?: Record<
		string,
		| {
				/**
				 * Input path
				 */
				input: Input
				/**
				 * Zod schema for the input
				 */
				schema?: SchemaFn
		  }
		| Input
	>
	/**
	 * Include profile metadata.
	 *
	 * @default true
	 */
	includeUser?: boolean
	/**
	 * Include social accounts.
	 *
	 * @default true
	 */
	includeSocial?: boolean
	/**
	 * Include FUNDING.yml data.
	 *
	 * @default true
	 */
	includeFunding?: boolean
	/**
	 * Include organization teams and members.
	 *
	 * @default true
	 */
	includeTeams?: boolean
	/**
	 * Include pinned repositories from GraphQL.
	 *
	 * @default true
	 */
	includePinned?: boolean
	/**
	 * Request the rate limit endpoint.
	 *
	 * @default true
	 */
	includeRateLimit?: boolean
	/**
	 * Hooks for collection lifecycle.
	 */
	hook?: {
		/**
		 * Hook for each repo file.
		 */
		onContent?: (params: {
			opts: GitHubOpts
			id: string
			path: string
			url: string | undefined
			content: Content
		}) => Response<Content | ResponseVoid>
		/**
		 * Filter repositories before content and releases are requested.
		 */
		filterRepo?: (params: { repo: RepoMeta; opts: GitHubOpts }) => Response<boolean>
		/**
		 * Hook for after getting repository data. Return `false` to discard the repo.
		 */
		afterRepo?: (params: {
			opts: GitHubOpts
			data: RepoRes[number]
		}) => Response<RepoRes[number] | ResponseVoid | false>
	}
	/**
	 * Extra headers for GitHub requests.
	 *
	 * @default { 'X-GitHub-Api-Version': '2022-11-28' }
	 */
	requestHeaders?: Record<string, string>
	/**
	 * Optional custom fetch implementation (useful for tests or custom transports).
	 */
	fetchImpl?: typeof fetch
}
