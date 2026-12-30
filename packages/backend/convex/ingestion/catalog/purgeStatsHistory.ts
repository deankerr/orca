import { v } from 'convex/values'

import { internal } from '#generated/api'
import { internalMutation } from '#generated/server'

import { ENDPOINT_STATS_TABLE } from '../../catalog/tables/stats'

/** Rows deleted per transaction, far below Convex's 16,000-document and 16 MiB write limits. */
const PAGE_SIZE = 1000

/**
 * Delete every retired stats history row, one scheduled page at a time. The cursor moves past
 * deleted rows, so later pages do not rescan them. Start without arguments; starting again after
 * an interruption continues with the rows that remain.
 */
export const run = internalMutation({
  args: { cursor: v.optional(v.string()), deleted: v.optional(v.number()) },
  handler: async (ctx, { cursor = null, deleted = 0 }) => {
    const { continueCursor, isDone, page } = await ctx.db
      .query(ENDPOINT_STATS_TABLE)
      .paginate({ cursor, numItems: PAGE_SIZE })

    for (const row of page) {
      await ctx.db.delete(ENDPOINT_STATS_TABLE, row._id)
    }

    const total = deleted + page.length

    if (isDone) {
      console.log(`Purged ${total} stats history rows`)
    } else {
      await ctx.scheduler.runAfter(0, internal.ingestion.catalog.purgeStatsHistory.run, {
        cursor: continueCursor,
        deleted: total,
      })
    }

    return null
  },
  returns: v.null(),
})
