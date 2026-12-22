import { App } from 'backan'

import { version, name } from '../package.json'

import type { Collectium } from '@collectium/core'

type RouteData = {
	data: () => Promise<unknown>
	validate?: () => boolean
}

type Routes<Opts> = (data: { collectium: Collectium; opts: Opts }) => {
	all: {
		data: () => Promise<unknown>
		validate?: () => boolean
	}
	custom: RouteData
	preset: Record<string, RouteData>
}

const toOpenApiSchema = (schema: unknown) => {
	if (schema && typeof schema === 'object' && 'toJSONSchema' in schema) {
		try {
			const toJSONSchema = (schema as { toJSONSchema: (params: Record<string, unknown>) => unknown }).toJSONSchema
			return toJSONSchema.call(schema, { io: 'output', unrepresentable: 'any' })
		} catch {
			return {}
		}
	}
	return {}
}

class AppCore<Env extends object, Opts> {
	#route

	constructor(
		public app: App<Env>,
		protected collectium: Collectium,
		routes: Routes<Opts>,
		opts: Opts,
	) {
		this.#route = routes({
			collectium: this.collectium,
			opts: opts,
		})
	}

	#addAllRoute() {
		const exists = this.#route.all.validate ? this.#route.all.validate() : true
		if (!exists) return

		this.app.add(
			{
				method: 'get',
				path: '/all',
				summary: 'Get all data',
				responses: {
					200: this.app.response.responseJSONSuccess(
						toOpenApiSchema(this.collectium.schema.res) as Parameters<
							typeof this.app.response.responseJSONSuccess
						>[0],
					),
					400: this.app.response.responseJSONError400,
					500: this.app.response.responseJSONError500,
				},
			},
			async c => {
				try {
					const data = await this.#route.all.data()
					return this.app.response.addSuccessResponse(c, data as object)
				} catch (e) {
					return this.app.response.add500Error(c, e)
				}
			},
		)
	}

	#addPresetRoute(id: string) {
		const route = this.#route.preset[id]
		if (!route) return
		const exists = route.validate ? route.validate() : true
		if (!exists) return

		const entry = this.collectium.presets[id]
		const schema = entry?.schema

		this.app.add(
			{
				method: 'get',
				path: `/preset/${id}`,
				summary: `Get ${id} preset data`,
				responses: {
					200: this.app.response.responseJSONSuccess(
						toOpenApiSchema(schema) as Parameters<typeof this.app.response.responseJSONSuccess>[0],
					),
					400: this.app.response.responseJSONError400,
					500: this.app.response.responseJSONError500,
				},
			},
			async c => {
				try {
					const data = await route.data()
					return this.app.response.addSuccessResponse(c, data as object)
				} catch (e) {
					return this.app.response.add500Error(c, e)
				}
			},
		)
	}

	#addCustomRoute() {
		const exists = this.#route.custom.validate ? this.#route.custom.validate() : true
		if (!exists) return

		this.app.add(
			{
				method: 'get',
				path: '/custom',
				summary: 'Get custom data',
				responses: {
					200: this.app.response.responseJSONSuccess(
						toOpenApiSchema(this.collectium.custom.schema.res) as Parameters<
							typeof this.app.response.responseJSONSuccess
						>[0],
					),
					400: this.app.response.responseJSONError400,
					500: this.app.response.responseJSONError500,
				},
			},
			async c => {
				try {
					const data = await this.#route.custom.data()
					return this.app.response.addSuccessResponse(c, data || {})
				} catch (e) {
					return this.app.response.add500Error(c, e)
				}
			},
		)
	}

	public run(): App<Env> {
		this.#addAllRoute()
		for (const id of Object.keys(this.collectium.presets)) this.#addPresetRoute(id)
		this.#addCustomRoute()
		return this.app
	}
}

type CreateOpts = {
	/** Collectium instance */
	collectium: Collectium
	/** App Options */
	appOpts?: ConstructorParameters<typeof App>[0]
}

export const createAppFn =
	<Opts = undefined>(routes: Routes<Opts>, description = `${name} API documentation`) =>
	(
		data: Opts extends undefined
			? CreateOpts
			: CreateOpts & {
					/** Options */
					opts: Opts
				},
	) => {
		if (!data.collectium) throw Error('collectium instance param not exist')

		const backanApp = new App({
			version,
			title: name,
			description,
			contact: {
				url: 'https://pigeonposse.com',
				mail: 'angelo@pigeonposse.com',
			},
			...data.appOpts,
		})

		const opts = 'opts' in data ? data.opts : undefined
		const appFactory = new AppCore(backanApp, data.collectium, routes, opts as Opts)

		appFactory.run()

		return appFactory.app
	}
