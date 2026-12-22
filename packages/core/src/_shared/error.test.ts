import { describe, expect, it } from 'vitest'

import { catchError, catchErrorSync, TypedError } from './error'

describe('error helpers', () => {
	it('creates typed errors with data and stack', () => {
		const err = new TypedError('boom', { reason: 'test' })
		expect(err).toBeInstanceOf(Error)
		expect(err.message).toBe('boom')
		expect(err.data).toEqual({ reason: 'test' })
		expect(err.stack).toBeTruthy()
	})

	it('catches promise errors', async () => {
		const [error, value] = await catchError(Promise.resolve(1))
		expect(error).toBeUndefined()
		expect(value).toBe(1)
		const [failure] = await catchError(Promise.reject(new Error('failed')))
		expect(failure).toBeInstanceOf(Error)
	})

	it('catches sync errors', () => {
		expect(catchErrorSync(() => 2)).toEqual([undefined, 2])
		const result = catchErrorSync(() => {
			throw new Error('sync failure')
		})
		expect(result[0]).toBeInstanceOf(Error)
	})
})
