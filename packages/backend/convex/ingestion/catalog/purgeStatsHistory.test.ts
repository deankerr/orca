import { drainScheduledFunctions } from '@orca/config/testing'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'

import { internal } from '#generated/api'

import { ENDPOINT_STATS_TABLE } from '../../catalog/tables/stats'
import { setup } from '../../harness.testing'
import { hour } from '../operators/testing'

beforeEach(() => {
  vi.useFakeTimers()
})

afterEach(() => {
  vi.restoreAllMocks()
  vi.useRealTimers()
})

test('purge deletes one bounded page per transaction until the table is empty', async () => {
  const t = setup()
  const log = vi.spyOn(console, 'log').mockImplementation(() => undefined)

  await t.run(async (ctx) => {
    for (let index = 0; index < 2500; index += 1) {
      await ctx.db.insert(ENDPOINT_STATS_TABLE, {
        endpoint_id: `e${index}`,
        sample: { p50_latency: index },
        scan_at: hour(0),
        tier: 'default',
      })
    }
  })

  const remaining = async () =>
    await t.run(async (ctx) => {
      const rows = await ctx.db.query(ENDPOINT_STATS_TABLE).collect()

      return rows.length
    })

  await t.mutation(internal.ingestion.catalog.purgeStatsHistory.run, {})
  expect(await remaining()).toBe(1500)

  await drainScheduledFunctions(t)
  expect(await remaining()).toBe(0)
  expect(log).toHaveBeenCalledWith('Purged 2500 stats history rows')
})
