# Endpoint history

Endpoint UUIDs retain continuity across changes to model, provider, provider tag, and availability.
A model's history selects membership periods; an endpoint's history follows that identity throughout.
Provider tags are changing, non-unique routing labels.

## Continuing state

| History               | Retained meaning                            | Meaning of no new row                                 |
| --------------------- | ------------------------------------------- | ----------------------------------------------------- |
| Endpoint observations | Availability and model/provider/tag context | Prior state continues.                                |
| Pricing               | Complete observed quotes                    | Prior quote continues within its availability period. |

Availability and relationships travel together in observations. A model move ends the former
membership without unlisting the endpoint. A tag change can occur while its price stays unchanged;
quote rows alone cannot reconstruct these transitions.

Discover historical members through relationship indexes, then follow each endpoint's full context.
The observation ending membership can be indexed under the destination model or provider. Interpret
provider identities under the normalization rules that produced the observations.

## Reading history

- Pricing History loads complete model histories and applies the continuity rules in `pricing-history.md`.
- Price ranges need the preceding quote and availability state.
- Shared endpoint identity and scan time do not make these histories' absence semantics interchangeable.

## Retired stats history

Catalog keeps only the latest stats snapshot; earlier readings remain recoverable from retained scans.
`catalog_stats_history` is no longer written or read, and stays in the schema until its rows are purged:

```sh
bunx convex run ingestion/catalog/purgeStatsHistory:run --deployment <deployment>
```

It irreversibly deletes 1,000 rows per scheduled mutation and logs `Purged N stats history rows` when the table is
empty. Run it only after the deployment has stopped writing the table; if interrupted, run it again.
