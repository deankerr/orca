import { defineTable } from 'convex/server'
import { v } from 'convex/values'

export const ENDPOINT_STATS_TABLE = 'catalog_stats_history' as const

/**
 * Retired: nothing writes or reads this table. It stays in the schema only so
 * `ingestion/catalog/purgeStatsHistory` can delete its rows; remove both once it is empty.
 */
export const endpointStatsTable = defineTable({
  endpoint_id: v.string(),
  sample: v.record(v.string(), v.union(v.number(), v.string(), v.null())),
  scan_at: v.string(),
  tier: v.string(),
})
  .index('by_endpoint_id_and_scan_at_and_tier', ['endpoint_id', 'scan_at', 'tier'])
  .index('by_scan_at', ['scan_at'])
